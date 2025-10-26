// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { authenticate, createCorsHeaders } from "../_shared/auth.ts"

const corsHeaders = createCorsHeaders()

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const user = await authenticate(req)

    const { bucket, filename, contentType } = await req.json()
    
    if (!bucket || !filename || !contentType) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    const allowedBuckets = ['art-uploads', 'art-cutout', 'previews', 'references', 'mockups']
    if (!allowedBuckets.includes(bucket)) {
      return new Response(
        JSON.stringify({ error: 'Invalid bucket' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg']
    const fileExt = filename.toLowerCase().substring(filename.lastIndexOf('.'))
    if (!allowedExtensions.includes(fileExt)) {
      return new Response(
        JSON.stringify({ error: 'Invalid file extension' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    const filePath = `${user.id}/${crypto.randomUUID()}/${filename}`
    
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    )

    const { data, error: signError } = await supabaseAdmin
      .storage
      .from(bucket)
      .createSignedUploadUrl(filePath)

    if (signError) {
      throw signError
    }

    const { signedUrl, token: uploadToken } = data

    const response = {
      uploadUrl: signedUrl,
      publicPath: `${bucket}/${filePath}`,
      token: uploadToken
    }

    return new Response(
      JSON.stringify(response),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return new Response(
      JSON.stringify({ error: message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})