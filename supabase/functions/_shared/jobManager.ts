export interface JobInput {
  assetId?: string
  designId?: string
  options?: Record<string, any>
}

export interface JobOutput {
  cutoutAssetId?: string
  previewUrl?: string
  optimizedUrl?: string
  width?: number
  height?: number
}

export interface Job {
  id: string
  user_id: string
  type: 'remove_bg' | 'preview_render' | 'optimize'
  status: 'queued' | 'running' | 'succeeded' | 'failed'
  input: JobInput
  output?: JobOutput
  error?: string
  created_at: string
  updated_at: string
  started_at?: string
  completed_at?: string
  retry_count: number
}

export interface NanobananaResponse {
  success: boolean
  data?: {
    url: string
    width: number
    height: number
    format: string
  }
  error?: string
}

export async function callNanobananaAPI(
  endpoint: string,
  payload: Record<string, any>
): Promise<NanobananaResponse> {
  const apiKey = Deno.env.get('NANOBANANA_API_KEY')
  const baseUrl = Deno.env.get('NANOBANANA_BASE_URL') || 'https://api.nanobanana.com'

  if (!apiKey) {
    throw new Error('NANOBANANA_API_KEY not configured')
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Nanobanana API error: ${response.status} ${errorText}`)
  }

  return await response.json()
}

export async function createJob(
  supabase: any,
  userId: string,
  type: Job['type'],
  input: JobInput
): Promise<Job> {
  const jobId = crypto.randomUUID()
  const now = new Date().toISOString()

  const job: Job = {
    id: jobId,
    user_id: userId,
    type,
    status: 'queued',
    input,
    created_at: now,
    updated_at: now,
    retry_count: 0
  }

  const { data, error } = await supabase
    .from('jobs')
    .insert(job)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create job: ${error.message}`)
  }

  return data
}

export async function updateJobStatus(
  supabase: any,
  jobId: string,
  status: Job['status'],
  output?: JobOutput,
  error?: string
): Promise<Job> {
  const updateData: Partial<Job> = {
    status,
    updated_at: new Date().toISOString()
  }

  if (status === 'running') {
    updateData.started_at = new Date().toISOString()
  } else if (status === 'succeeded' || status === 'failed') {
    updateData.completed_at = new Date().toISOString()
    updateData.output = output
    updateData.error = error
  }

  const { data, error: updateError } = await supabase
    .from('jobs')
    .update(updateData)
    .eq('id', jobId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to update job: ${updateError.message}`)
  }

  return data
}

export async function retryJob(
  supabase: any,
  job: Job,
  maxRetries = 3
): Promise<Job> {
  if (job.retry_count >= maxRetries) {
    throw new Error('Max retries exceeded')
  }

  const { data, error } = await supabase
    .from('jobs')
    .update({
      status: 'queued',
      retry_count: job.retry_count + 1,
      updated_at: new Date().toISOString(),
      error: null,
      started_at: null,
      completed_at: null
    })
    .eq('id', job.id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to retry job: ${error.message}`)
  }

  return data
}