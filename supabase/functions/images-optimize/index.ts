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
import { 
  downloadImage, 
  uploadImage, 
  validateImageSize
} from "../_shared/imageUtils.ts"

const corsHeaders = createCorsHeaders()
const rateLimiter = new RateLimiter(rateLimitConfigs.optimize)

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

    const { assetId, target } = await req.json()
    
    if (!assetId || !target) {
      return new Response(
        JSON.stringify({ error: 'assetId and target are required' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    if (!target.maxW || !target.maxH || !target.format) {
      return new Response(
        JSON.stringify({ error: 'target must include maxW, maxH, and format' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    const allowedFormats = ['jpeg', 'jpg', 'png', 'webp']
    if (!allowedFormats.includes(target.format.toLowerCase())) {
      return new Response(
        JSON.stringify({ error: 'Invalid format. Allowed: jpeg, jpg, png, webp' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    if (!validateImageSize(target.maxW, target.maxH, 2048)) {
      return new Response(
        JSON.stringify({ error: 'Invalid target size. Maximum 2048x2048 pixels' }),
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
      options: { target }
    }

    const job = await createJob(supabaseAdmin, user.id, 'optimize', jobInput)

    try {
      await updateJobStatus(supabaseAdmin, job.id, 'running')

      const imageUrl = `${Deno.env.get('SUPABASE_URL')}/storage/v1/object/public/${asset.storage_path}`
      
      const optimizePayload = {
        imageUrl,
        target: {
          maxWidth: target.maxW,
          maxHeight: target.maxH,
          format: target.format,
          quality: target.quality || 0.82,
          preserveAspectRatio: true
        }
      }

      const result = await callNanobananaAPI('/v1/optimize', optimizePayload)

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Optimization failed')
      }

      const optimizedAssetId = crypto.randomUUID()
      const fileName = `optimized_${Date.now()}.${target.format}`
      const filePath = `${user.id}/${optimizedAssetId}/${fileName}`

      const optimizedResponse = await fetch(result.data.url)
      if (!optimizedResponse.ok) {
        throw new Error('Failed to download optimized image')
      }

      const imageBuffer = await optimizedResponse.arrayBuffer()
      
      const contentType = `image/${target.format === 'jpg' ? 'jpeg' : target.format}`
      const publicOptimizedUrl = await uploadImage(
        supabaseAdmin,
        'previews',
        filePath,
        new Uint8Array(imageBuffer),
        contentType
      )

      const { error: createAssetError } = await supabaseAdmin
        .from('assets')
        .insert({
          id: optimizedAssetId,
          user_id: user.id,
          kind: 'optimized',
          storage_path: `previews/${filePath}`,
          url: publicOptimizedUrl,
          width: result.data.width,
          height: result.data.height,
          mime_type: contentType,
          size: imageBuffer.byteLength,
          created_at: new Date().toISOString()
        })

      if (createAssetError) {
        throw new Error(`Failed to create asset record: ${createAssetError.message}`)
      }

      const jobOutput: JobOutput = {
        optimizedUrl: publicOptimizedUrl,
        width: result.data.width,
        height: result.data.height
      }

      await updateJobStatus(supabaseAdmin, job.id, 'succeeded', jobOutput)

      return new Response(
        JSON.stringify({ optimizedUrl: publicOptimizedUrl }),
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