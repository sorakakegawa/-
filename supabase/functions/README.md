# Supabase Edge Functions for Stitchify 2D

This directory contains the Edge Functions for the Stitchify 2D mobile design tool's image processing API.

## Functions Overview

### 1. `/v1/uploads/presign` - uploads-presign
Generates presigned URLs for direct file uploads to Supabase Storage.

**Features:**
- JWT authentication required
- File extension validation
- Bucket access control
- SHA256 duplicate detection
- Size limits enforcement

### 2. `/v1/images/remove_bg` - images-remove-bg
Removes background from images using Gemini API via Nanobanana.

**Features:**
- Background removal with configurable strength and matting
- Automatic retry with exponential backoff (3 attempts)
- Job status tracking
- Rate limiting (5 requests per minute per user)
- PNG output with transparency preservation

### 3. `/v1/previews/render` - previews-render
Renders design previews by compositing layers onto mockup templates.

**Features:**
- Multi-layer composition (mockup base → texture → parts → art → text → effects)
- Color management (sRGB)
- Automatic shadow/wrinkle preservation
- Rate limiting (10 requests per minute per user)
- Real-time job status updates

### 4. `/v1/images/optimize` - images-optimize
Optimizes images by resizing, compressing, and format conversion.

**Features:**
- Multiple output formats (JPEG, PNG, WebP)
- Configurable quality settings
- Aspect ratio preservation
- Rate limiting (15 requests per minute per user)

### 5. `/v1/jobs/status` - jobs-status
Gets the status of image processing jobs.

**Features:**
- Real-time job status monitoring
- Progress tracking
- Error reporting
- Retry information

## Environment Variables

Required environment variables:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NANOBANANA_API_KEY=your-nanobanana-api-key
NANOBANANA_BASE_URL=https://api.nanobanana.com
```

## Security Features

- JWT token validation for all endpoints
- Row Level Security (RLS) policies
- Rate limiting per user
- File type and size validation
- CORS protection
- Input sanitization

## Error Handling

All functions implement comprehensive error handling:
- 401: Invalid authentication token
- 404: Resource not found
- 422: Validation errors
- 429: Rate limit exceeded
- 500: Internal server error

## Job Management

All image processing operations are tracked as jobs with states:
- `queued`: Job is waiting to be processed
- `running`: Job is currently being processed
- `succeeded`: Job completed successfully
- `failed`: Job failed (with error details)

Jobs include automatic retry logic with exponential backoff for transient failures.

## Rate Limiting

- Background removal: 5 requests per minute per user
- Preview rendering: 10 requests per minute per user
- Image optimization: 15 requests per minute per user
- Upload presign: 20 requests per minute per user

## Development

To run these functions locally:

```bash
supabase functions serve
```

To deploy to production:

```bash
supabase functions deploy
```

## Lint & Diagnostics

Run lint:

```bash
npm run lint
```

Apply automatic fixes:

```bash
npm run lint:fix
```

## Testing

Example curl commands for testing:

```bash
# Upload presign
curl -X POST http://localhost:54321/functions/v1/uploads/presign \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bucket":"art-uploads","filename":"test.png","contentType":"image/png"}'

# Remove background
curl -X POST http://localhost:54321/functions/v1/images/remove_bg \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"assetId":"your-asset-id","strength":"auto","matting":"soft"}'

# Render preview
curl -X POST http://localhost:54321/functions/v1/previews/render \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"designId":"your-design-id","view":"front","size":{"w":1200,"h":1200}}'
```