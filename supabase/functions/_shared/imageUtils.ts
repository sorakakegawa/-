export interface DesignLayer {
  id: string
  type: 'image' | 'text' | 'part'
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  visible: boolean
  zIndex: number
  assetId?: string
  text?: string
  fontSize?: number
  fontFamily?: string
  color?: string
  partType?: string
}

export interface DesignState {
  layers: DesignLayer[]
  backgroundColor: string
  canvasSize: { width: number; height: number }
  version: number
}

export interface MockupData {
  id: string
  name: string
  front_url: string
  back_url: string
  width: number
  height: number
  category: string
}

export async function downloadImage(url: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.status}`)
  }
  
  const buffer = await response.arrayBuffer()
  return new Uint8Array(buffer)
}

export async function uploadImage(
  supabase: any,
  bucket: string,
  path: string,
  data: Uint8Array,
  contentType: string
): Promise<string> {
  const { error } = await supabase
    .storage
    .from(bucket)
    .upload(path, data, {
      contentType,
      upsert: true
    })

  if (error) {
    throw new Error(`Upload failed: ${error.message}`)
  }

  const { data: { publicUrl } } = supabase
    .storage
    .from(bucket)
    .getPublicUrl(path)

  return publicUrl
}

export function validateImageSize(width: number, height: number, maxSize = 4096): boolean {
  return width <= maxSize && height <= maxSize && width > 0 && height > 0
}

export function calculateOptimalSize(
  originalWidth: number,
  originalHeight: number,
  targetWidth: number,
  targetHeight: number
): { width: number; height: number } {
  const aspectRatio = originalWidth / originalHeight
  const targetAspectRatio = targetWidth / targetHeight

  let width = targetWidth
  let height = targetHeight

  if (aspectRatio > targetAspectRatio) {
    height = Math.round(targetWidth / aspectRatio)
  } else {
    width = Math.round(targetHeight * aspectRatio)
  }

  return { width, height }
}