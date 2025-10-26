import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { authenticate, createCorsHeaders } from "../_shared/auth.ts"
import { RateLimiter, rateLimitConfigs } from "../_shared/rateLimiter.ts"
import { 
  createJob, 
  updateJobStatus, 
  retryJob, 
  callNanobananaAPI,
  JobInput,
  JobOutput
} from "../_shared/jobManager.ts"

const corsHeaders = createCorsHeaders()
const rateLimiter = new RateLimiter(rateLimitConfigs.removeBg)

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const user = await authenticate(req)
    
    const rateLimitCheck = await rateLimiter.checkLimit(req, user.id)
    if (!rateLimitCheck.allowed) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded',
          resetTime: rateLimitCheck.resetTime,
          retryAfter: Math.ceil((rateLimitCheck.resetTime - Date.now()) / 1000)
        }),
        { 
          headers: corsHeaders,
          status: 429 
        }
      )
    }

    const { assetId, strength = 'auto', matting = 'soft', output = { format: 'png' } } = await req.json()
    
    if (!assetId) {
      return new Response(
        JSON.stringify({ error: 'assetId is required' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    )

    const { data: asset, error: assetError } = await supabaseAdmin
      .from('assets')
      .select('*')
      .eq('id', assetId)
      .eq('user_id', user.id)
      .eq('kind', 'upload')
      .single()

    if (assetError || !asset) {
      return new Response(
        JSON.stringify({ error: 'Asset not found' }),
        { 
          headers: corsHeaders,
          status: 404 
        }
      )
    }

    const jobInput: JobInput = {
      assetId,
      options: { strength, matting, output }
    }

    const job = await createJob(supabaseAdmin, user.id, 'remove_bg', jobInput)

    try {
      await updateJobStatus(supabaseAdmin, job.id, 'running')

      const imageUrl = `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/public/${asset.storage_path}`
      
      const nanobananaPayload = {
        imageUrl,
        matting,
        strength,
        outputFormat: output.format || 'png'
      }

      const result = await callNanobananaAPI('/v1/remove-background', nanobananaPayload)

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Background removal failed')
      }

      const cutoutAssetId = crypto.randomUUID()
      const fileName = `cutout_${Date.now()}.png`
      const filePath = `${user.id}/${cutoutAssetId}/${fileName}`

      const cutoutResponse = await fetch(result.data.url)
      if (!cutoutResponse.ok) {
        throw new Error('Failed to download processed image')
      }

      const imageBuffer = await cutoutResponse.arrayBuffer()
      
      const { error: uploadError } = await supabaseAdmin
        .storage
        .from('art-cutout')
        .upload(filePath, imageBuffer, {
          contentType: 'image/png',
          upsert: false
        })

      if (uploadError) {
        throw new Error(`Failed to upload cutout: ${uploadError.message}`)
      }

      const { data: { publicUrl } } = supabaseAdmin
        .storage
        .from('art-cutout')
        .getPublicUrl(filePath)

      const { error: createAssetError } = await supabaseAdmin
        .from('assets')
        .insert({
          id: cutoutAssetId,
          user_id: user.id,
          kind: 'cutout',
          storage_path: `art-cutout/${filePath}`,
          url: publicUrl,
          width: result.data.width,
          height: result.data.height,
          mime_type: 'image/png',
          size: imageBuffer.byteLength,
          created_at: new Date().toISOString()
        })

      if (createAssetError) {
        throw new Error(`Failed to create asset record: ${createAssetError.message}`)
      }

      const jobOutput: JobOutput = {
        cutoutAssetId,
        cutoutUrl: publicUrl,
        width: result.data.width,
        height: result.data.height
      }

      await updateJobStatus(supabaseAdmin, job.id, 'succeeded', jobOutput)

      return new Response(
        JSON.stringify({
          cutoutAssetId,
          cutoutUrl: publicUrl,
          width: result.data.width,
          height: result.data.height
        }),
        { 
          headers: corsHeaders,
          status: 200 
        }
      )

    } catch (error) {
      await updateJobStatus(supabaseAdmin, job.id, 'failed', undefined, error.message)

      if (job.retry_count < 3) {
        setTimeout(async () => {
          try {
            await retryJob(supabaseAdmin, job)
          } catch (retryError) {
            console.error('Retry failed:', retryError)
          }
        }, Math.pow(2, job.retry_count) * 1000)
      }

      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          headers: corsHeaders,
          status: 500 
        }
      )
    }

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: corsHeaders,
        status: error.message === 'Invalid token' ? 401 : 500 
      }
    )
  }
})