import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7"
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { authenticate, createCorsHeaders } from "../_shared/auth.ts"
import { RateLimiter, rateLimitConfigs } from "../_shared/rateLimiter.ts"
import { 
  createJob, 
  updateJobStatus, 
  retryJob, 
  JobInput,
  JobOutput
} from "../_shared/jobManager.ts"

const corsHeaders = createCorsHeaders()

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const user = await authenticate(req)
    
    const { jobId } = await req.json()
    
    if (!jobId) {
      return new Response(
        JSON.stringify({ error: 'jobId is required' }),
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

    const { data: job, error: jobError } = await supabaseAdmin
      .from('jobs')
      .select('*')
      .eq('id', jobId)
      .eq('user_id', user.id)
      .single()

    if (jobError || !job) {
      return new Response(
        JSON.stringify({ error: 'Job not found' }),
        { 
          headers: corsHeaders,
          status: 404 
        }
      )
    }

    return new Response(
      JSON.stringify({
        id: job.id,
        type: job.type,
        status: job.status,
        input: job.input,
        output: job.output,
        error: job.error,
        created_at: job.created_at,
        updated_at: job.updated_at,
        started_at: job.started_at,
        completed_at: job.completed_at,
        retry_count: job.retry_count
      }),
      { 
        headers: corsHeaders,
        status: 200 
      }
    )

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