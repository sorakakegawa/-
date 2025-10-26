export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

export function validateFileExtension(filename: string, allowedExtensions: string[]): ValidationResult {
  const errors: ValidationError[] = []
  const fileExt = filename.toLowerCase().substring(filename.lastIndexOf('.'))
  
  if (!allowedExtensions.includes(fileExt)) {
    errors.push({
      field: 'filename',
      message: `Invalid file extension. Allowed: ${allowedExtensions.join(', ')}`
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateImageSize(width: number, height: number, maxSize: number = 4096): ValidationResult {
  const errors: ValidationError[] = []
  
  if (width <= 0 || height <= 0) {
    errors.push({
      field: 'dimensions',
      message: 'Width and height must be positive numbers'
    })
  }
  
  if (width > maxSize || height > maxSize) {
    errors.push({
      field: 'dimensions',
      message: `Maximum image size is ${maxSize}x${maxSize} pixels`
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateBucketName(bucket: string, allowedBuckets: string[]): ValidationResult {
  const errors: ValidationError[] = []
  
  if (!allowedBuckets.includes(bucket)) {
    errors.push({
      field: 'bucket',
      message: `Invalid bucket. Allowed: ${allowedBuckets.join(', ')}`
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateContentType(contentType: string, allowedTypes: string[]): ValidationResult {
  const errors: ValidationError[] = []
  
  if (!allowedTypes.includes(contentType.toLowerCase())) {
    errors.push({
      field: 'contentType',
      message: `Invalid content type. Allowed: ${allowedTypes.join(', ')}`
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateUUID(uuid: string): ValidationResult {
  const errors: ValidationError[] = []
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  
  if (!uuidRegex.test(uuid)) {
    errors.push({
      field: 'id',
      message: 'Invalid UUID format'
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function validateProcessingOptions(options: any): ValidationResult {
  const errors: ValidationError[] = []
  
  if (options.strength && typeof options.strength !== 'string' && typeof options.strength !== 'number') {
    errors.push({
      field: 'strength',
      message: 'Strength must be a string or number'
    })
  }
  
  if (options.matting && !['hard', 'soft', 'auto'].includes(options.matting)) {
    errors.push({
      field: 'matting',
      message: 'Matting must be one of: hard, soft, auto'
    })
  }
  
  if (options.output?.format && !['png', 'jpg', 'jpeg', 'webp'].includes(options.output.format)) {
    errors.push({
      field: 'output.format',
      message: 'Output format must be one of: png, jpg, jpeg, webp'
    })
  }

  return { isValid: errors.length === 0, errors }
}

export function createErrorResponse(message: string, status: number = 400): Response {
  return new Response(
    JSON.stringify({ error: message }),
    { 
      headers: { 'Content-Type': 'application/json' },
      status 
    }
  )
}

export function createValidationErrorResponse(errors: ValidationError[]): Response {
  return new Response(
    JSON.stringify({ 
      error: 'Validation failed',
      errors 
    }),
    { 
      headers: { 'Content-Type': 'application/json' },
      status: 422 
    }
  )
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase()
}

export function generateFilePath(userId: string, filename: string): string {
  const timestamp = Date.now()
  const randomId = crypto.randomUUID().split('-')[0]
  const sanitizedFilename = sanitizeFilename(filename)
  return `${userId}/${timestamp}_${randomId}_${sanitizedFilename}`
}