import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { authenticate, createCorsHeaders } from "../_shared/auth.ts"
import { RateLimiter, rateLimitConfigs } from "../_shared/rateLimiter.ts"
import { 
  createJob, 
  updateJobStatus, 
  callNanobananaAPI,
  JobInput,
  JobOutput
} from "../_shared/jobManager.ts"
import { 
  downloadImage, 
  uploadImage, 
  validateImageSize,
  DesignState,
  MockupData
} from "../_shared/imageUtils.ts"

const corsHeaders = createCorsHeaders()
const rateLimiter = new RateLimiter(rateLimitConfigs.previewRender)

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

    const { designId, view = 'front', size = { w: 1200, h: 1200 }, quality = 0.85 } = await req.json()
    
    if (!designId) {
      return new Response(
        JSON.stringify({ error: 'designId is required' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    if (!['front', 'back'].includes(view)) {
      return new Response(
        JSON.stringify({ error: 'Invalid view. Must be "front" or "back"' }),
        { 
          headers: corsHeaders,
          status: 400 
        }
      )
    }

    if (!validateImageSize(size.w, size.h, 2048)) {
      return new Response(
        JSON.stringify({ error: 'Invalid size. Maximum 2048x2048 pixels' }),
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

    const { data: design, error: designError } = await supabaseAdmin
      .from('designs')
      .select(`
        *,
        mockups!inner(*)
      `)
      .eq('id', designId)
      .eq('user_id', user.id)
      .single()

    if (designError || !design) {
      return new Response(
        JSON.stringify({ error: 'Design not found' }),
        { 
          headers: corsHeaders,
          status: 404 
        }
      )
    }

    const jobInput: JobInput = {
      designId,
      options: { view, size, quality }
    }

    const job = await createJob(supabaseAdmin, user.id, 'preview_render', jobInput)

    try {
      await updateJobStatus(supabaseAdmin, job.id, 'running')

      const designState: DesignState = JSON.parse(design.state_json || '{"layers":[]}')
      const mockup: MockupData = design.mockups

      const mockupUrl = view === 'front' ? mockup.front_url : mockup.back_url
      
      const mockupImage = await downloadImage(mockupUrl)
      
      const layers = designState.layers
        .filter(layer => layer.visible)
        .sort((a, b) => a.zIndex - b.zIndex)

      const renderPayload = {
        baseImage: {
          data: Array.from(mockupImage),
          width: mockup.width,
          height: mockup.height,
          format: 'png'
        },
        layers: layers.map(layer => ({
          ...layer,
          imageData: layer.assetId ? null : undefined
        })),
        outputSize: size,
        quality,
        view
      }

      for (const layer of layers) {
        if (layer.assetId) {
          const { data: asset } = await supabaseAdmin
            .from('assets')
            .select('url, width, height')
            .eq('id', layer.assetId)
            .eq('user_id', user.id)
            .single()

          if (asset) {
            const assetImage = await downloadImage(asset.url)
            renderPayload.layers.find(l => l.id === layer.id)!.imageData = Array.from(assetImage)
          }
        }
      }

      const result = await callNanobananaAPI('/v1/render-preview', renderPayload)

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Preview rendering failed')
      }

      const previewUrl = result.data.url
      const previewPath = `previews/${user.id}/${designId}_${view}_${Date.now()}.jpg`

      const previewImage = await downloadImage(previewUrl)
      const publicPreviewUrl = await uploadImage(
        supabaseAdmin,
        'previews',
        previewPath,
        previewImage,
        'image/jpeg'
      )

      const { error: updateError } = await supabaseAdmin
        .from('designs')
        .update({
          preview_url: publicPreviewUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', designId)

      if (updateError) {
        throw new Error(`Failed to update design preview: ${updateError.message}`)
      }

      const jobOutput: JobOutput = {
        previewUrl: publicPreviewUrl,
        width: size.w,
        height: size.h
      }

      await updateJobStatus(supabaseAdmin, job.id, 'succeeded', jobOutput)

      return new Response(
        JSON.stringify({ previewUrl: publicPreviewUrl }),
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