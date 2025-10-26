# Stitchify 2D - API統合ガイド

## 🎯 概要
このドキュメントは、Stitchify 2D Mobile Design ToolのフロントエンドとSupabase Edge Functionsの連携方法を定義します。

---

## 📡 API エンドポイント一覧

### 1. ファイルアップロード
```
POST /v1/uploads/presign
```
**用途**: モックアップ画像、アセット、アップロード用の署名付きURL生成

**リクエスト**: 
```json
{
  "bucket": "mockups" | "designs" | "parts" | "assets",
  "filename": "string",
  "contentType": "image/png" | "image/jpeg" | "image/webp",
  "size": number // bytes
}
```

**レスポンス**:
```json
{
  "presignedUrl": "string",
  "publicUrl": "string",
  "assetId": "string"
}
```

**統合ポイント**:
- [ ] モックアップアップロード
- [ ] デザイン画像アップロード
- [ ] パーツ画像アップロード
- [ ] 参考写真アップロード

### 2. 背景除去
```
POST /v1/images/remove_bg
```
**用途**: アップロードした画像の背景除去

**リクエスト**:
```json
{
  "assetId": "string",
  "strength": "auto" | "soft" | "medium" | "strong",
  "matting": "none" | "soft" | "precise",
  "output": "png"
}
```

**レスポンス**:
```json
{
  "jobId": "string",
  "status": "queued" | "running" | "succeeded" | "failed",
  "result": {
    "assetId": "string",
    "url": "string"
  }
}
```

**統合ポイント**:
- [ ] デザイン画像の背景除去
- [ ] パーツ画像の背景除去
- [ ] リアルタイム進捗表示

### 3. 画像最適化
```
POST /v1/images/optimize
```
**用途**: 画像のリサイズ、圧縮、フォーマット変換

**リクエスト**:
```json
{
  "assetId": "string",
  "width": number,
  "height": number,
  "quality": 0.1-1.0,
  "format": "jpeg" | "png" | "webp",
  "maintainAspectRatio": boolean
}
```

**レスポンス**:
```json
{
  "jobId": "string",
  "status": "queued" | "running" | "succeeded" | "failed",
  "result": {
    "assetId": "string",
    "url": "string",
    "size": {
      "width": number,
      "height": number,
      "fileSize": number
    }
  }
}
```

**統合ポイント**:
- [ ] 画像の自動最適化
- [ ] サイズ調整
- [ ] 品質設定

### 4. プレビュー生成
```
POST /v1/previews/render
```
**用途**: デザインのプレビュー画像生成

**リクエスト**:
```json
{
  "designId": "string",
  "view": "front" | "back",
  "size": {
    "width": number,
    "height": number
  },
  "layers": [
    {
      "type": "mockup",
      "assetId": "string",
      "position": { "x": number, "y": number },
      "scale": number,
      "opacity": number
    },
    {
      "type": "design",
      "assetId": "string",
      "position": { "x": number, "y": number },
      "scale": number,
      "rotation": number,
      "opacity": number
    }
  ]
}
```

**レスポンス**:
```json
{
  "jobId": "string",
  "status": "queued" | "running" | "succeeded" | "failed",
  "result": {
    "previewId": "string",
    "url": "string",
    "thumbnailUrl": "string"
  }
}
```

**統合ポイント**:
- [ ] リアルタイムプレビュー
- [ ] 表/裏切替
- [ ] レイヤー合成

### 5. ジョブステータス確認
```
GET /v1/jobs/status/:jobId
```
**用途**: 非同期処理の進捗確認

**レスポンス**:
```json
{
  "jobId": "string",
  "status": "queued" | "running" | "succeeded" | "failed",
  "progress": 0-100,
  "result": any,
  "error": string | null,
  "retryCount": number,
  "createdAt": "ISO timestamp",
  "updatedAt": "ISO timestamp"
}
```

**統合ポイント**:
- [ ] 進捗バー表示
- [ ] エラーハンドリング
- [ ] 自動リトライ

---

## 🏗️ フロントエンド統合アーキテクチャ

### APIクライアント設定
```typescript
// lib/api/client.ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export const apiClient = {
  async request(endpoint: string, options: RequestInit) {
    const response = await fetch(`${supabase.functions.invoke(endpoint)}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        ...options.headers
      }
    })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`)
    }
    
    return response.json()
  }
}
```

### カスタムフック
```typescript
// hooks/useApi.ts
import { useState, useCallback } from 'react'
import { apiClient } from '@/lib/api/client'

export function useApi() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const request = useCallback(async (endpoint: string, options: RequestInit) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await apiClient.request(endpoint, options)
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { request, loading, error }
}
```

### ジョブ進捗監視フック
```typescript
// hooks/useJobProgress.ts
import { useEffect, useState } from 'react'
import { useApi } from './useApi'

export function useJobProgress(jobId: string) {
  const { request } = useApi()
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<'queued' | 'running' | 'succeeded' | 'failed'>('queued')
  const [result, setResult] = useState<any>(null)

  useEffect(() => {
    const poll = async () => {
      try {
        const data = await request(`/v1/jobs/status/${jobId}`, { method: 'GET' })
        setProgress(data.progress)
        setStatus(data.status)
        
        if (data.status === 'succeeded') {
          setResult(data.result)
        } else if (data.status === 'failed') {
          console.error('Job failed:', data.error)
        } else {
          // Continue polling
          setTimeout(poll, 1000)
        }
      } catch (error) {
        console.error('Failed to get job status:', error)
      }
    }

    poll()
  }, [jobId, request])

  return { progress, status, result }
}
```

---

## 📱 UI統合ポイント

### 1. ファイルアップロードフロー
```typescript
// components/FileUploadButton.tsx
export function FileUploadButton({ onUpload }: { onUpload: (url: string) => void }) {
  const { request, loading } = useApi()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      // 1. Get presigned URL
      const { presignedUrl, publicUrl } = await request('/v1/uploads/presign', {
        method: 'POST',
        body: JSON.stringify({
          bucket: 'designs',
          filename: file.name,
          contentType: file.type,
          size: file.size
        })
      })

      // 2. Upload to storage
      await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type }
      })

      // 3. Notify parent
      onUpload(publicUrl)
    } catch (error) {
      console.error('Upload failed:', error)
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button onClick={() => fileInputRef.current?.click()} disabled={loading}>
        {loading ? 'アップロード中...' : '画像を選択'}
      </Button>
    </>
  )
}
```

### 2. 背景除去統合
```typescript
// components/RemoveBackgroundButton.tsx
export function RemoveBackgroundButton({ imageUrl, onComplete }: { 
  imageUrl: string, 
  onComplete: (url: string) => void 
}) {
  const { request } = useApi()
  const [jobId, setJobId] = useState<string | null>(null)
  
  const { progress, status, result } = useJobProgress(jobId || '')

  const handleRemoveBackground = async () => {
    try {
      // Extract asset ID from URL
      const assetId = imageUrl.split('/').pop()?.split('?')[0]
      
      const { jobId: newJobId } = await request('/v1/images/remove_bg', {
        method: 'POST',
        body: JSON.stringify({
          assetId,
          strength: 'auto',
          matting: 'soft',
          output: 'png'
        })
      })
      
      setJobId(newJobId)
    } catch (error) {
      console.error('Background removal failed:', error)
    }
  }

  useEffect(() => {
    if (status === 'succeeded' && result) {
      onComplete(result.url)
      setJobId(null)
    }
  }, [status, result, onComplete])

  return (
    <div className="space-y-2">
      <Button 
        onClick={handleRemoveBackground}
        disabled={!!jobId && status !== 'failed'}
      >
        背景を除去
      </Button>
      
      {jobId && (
        <div className="space-y-1">
          <Progress value={progress} className="w-full" />
          <p className="text-xs text-gray-500">
            {status === 'queued' && '待機中...'}
            {status === 'running' && '処理中...'}
            {status === 'succeeded' && '完了!'}
            {status === 'failed' && 'エラーが発生しました'}
          </p>
        </div>
      )}
    </div>
  )
}
```

### 3. プレビュー生成統合
```typescript
// components/PreviewGenerator.tsx
export function PreviewGenerator({ 
  design, 
  mockup, 
  onPreviewGenerated 
}: { 
  design: any, 
  mockup: any, 
  onPreviewGenerated: (url: string) => void 
}) {
  const { request } = useApi()
  const [jobId, setJobId] = useState<string | null>(null)
  
  const { progress, status, result } = useJobProgress(jobId || '')

  const generatePreview = async () => {
    try {
      const { jobId: newJobId } = await request('/v1/previews/render', {
        method: 'POST',
        body: JSON.stringify({
          designId: design.id,
          view: mockup.view,
          size: { width: 1200, height: 1200 },
          layers: [
            {
              type: 'mockup',
              assetId: mockup.assetId,
              position: { x: 0, y: 0 },
              scale: 1,
              opacity: 1
            },
            {
              type: 'design',
              assetId: design.assetId,
              position: design.position,
              scale: design.scale,
              rotation: design.rotation,
              opacity: design.opacity
            }
          ]
        })
      })
      
      setJobId(newJobId)
    } catch (error) {
      console.error('Preview generation failed:', error)
    }
  }

  useEffect(() => {
    if (status === 'succeeded' && result) {
      onPreviewGenerated(result.url)
      setJobId(null)
    }
  }, [status, result, onPreviewGenerated])

  return (
    <div className="space-y-2">
      <Button onClick={generatePreview} disabled={!!jobId}>
        プレビュー生成
      </Button>
      
      {jobId && status === 'running' && (
        <div className="space-y-1">
          <Progress value={progress} className="w-full" />
          <p className="text-xs text-gray-500">プレビュー生成中...</p>
        </div>
      )}
    </div>
  )
}
```

---

## 🔄 エラーハンドリング & リトライ

### エラーハンドリング戦略
```typescript
// utils/errorHandler.ts
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export function handleAPIError(error: any): string {
  if (error instanceof APIError) {
    switch (error.statusCode) {
      case 401:
        return '認証エラー。再度ログインしてください。'
      case 403:
        return 'アクセス権限がありません。'
      case 404:
        return 'リソースが見つかりません。'
      case 429:
        return 'レート制限に達しました。しばらく待ってください。'
      case 500:
        return 'サーバーエラーが発生しました。'
      default:
        return 'エラーが発生しました。'
    }
  }
  
  if (error instanceof Error) {
    return error.message
  }
  
  return '不明なエラーが発生しました。'
}
```

### 自動リトライ機構
```typescript
// utils/retry.ts
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }
  
  throw lastError!
}
```

---

## 📊 パフォーマンス最適化

### キャッシング戦略
```typescript
// hooks/useCachedAPI.ts
import { useCallback, useRef } from 'react'

export function useCachedAPI() {
  const cache = useRef(new Map<string, { data: any; timestamp: number }>())
  
  const cachedRequest = useCallback(async (
    key: string,
    fn: () => Promise<any>,
    ttl = 5 * 60 * 1000 // 5 minutes
  ) => {
    const cached = cache.current.get(key)
    
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data
    }
    
    const data = await fn()
    cache.current.set(key, { data, timestamp: Date.now() })
    
    return data
  }, [])
  
  const invalidate = useCallback((key: string) => {
    cache.current.delete(key)
  }, [])
  
  return { cachedRequest, invalidate }
}
```

### デバウンシング
```typescript
// hooks/useDebounce.ts
export function useDebounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout>()
  
  return useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      func(...args)
    }, delay)
  }, [func, delay]) as T
}
```

---

## 🔐 セキュリティ考慮事項

### 1. 認証トークン管理
- JWTトークンの自動更新
- リフレッシュトークンの処理
- セッションタイムアウト処理

### 2. レート制限対応
```typescript
// utils/rateLimit.ts
export function createRateLimiter(limit: number, windowMs: number) {
  let count = 0
  let windowStart = Date.now()
  
  return {
    canMakeRequest(): boolean {
      const now = Date.now()
      
      if (now - windowStart > windowMs) {
        count = 0
        windowStart = now
      }
      
      if (count >= limit) {
        return false
      }
      
      count++
      return true
    }
  }
}
```

### 3. 入力検証
```typescript
// utils/validation.ts
export function validateImageUpload(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 10 * 1024 * 1024 // 10MB
  
  if (!validTypes.includes(file.type)) {
    throw new Error('サポートされていないファイル形式です。')
  }
  
  if (file.size > maxSize) {
    throw new Error('ファイルサイズは10MB以下にしてください。')
  }
  
  return true
}
```

---

## 🧪 テスト戦略

### 統合テスト例
```typescript
// __tests__/api.integration.test.ts
describe('API Integration', () => {
  it('should upload file successfully', async () => {
    const mockFile = new File(['test'], 'test.png', { type: 'image/png' })
    
    const { presignedUrl } = await uploadFile(mockFile)
    expect(presignedUrl).toBeDefined()
  })
  
  it('should handle API errors gracefully', async () => {
    await expect(uploadFile(null as any)).rejects.toThrow()
  })
  
  it('should poll job status correctly', async () => {
    const jobId = 'test-job-id'
    const { progress, status } = await pollJobStatus(jobId)
    
    expect(progress).toBeGreaterThanOrEqual(0)
    expect(progress).toBeLessThanOrEqual(100)
    expect(['queued', 'running', 'succeeded', 'failed']).toContain(status)
  })
})
```

---

## 📈 メトリクス & モニタリング

### パフォーマンスメトリクス
- API レスポンスタイム
- エラーレート
- ジョブ完了時間
- ユーザー操作の成功率

### ビジネスメトリクス
- 画像処理数
- ユーザーアクティビティ
- 変換率
- ユーザー満足度

---

## 🔮 将来の拡張

### 計画されている機能
- WebSocket リアルタイム更新
- バッチ処理 API
- カスタムモデル統合
- AI 提案機能
- コラボレーション機能

### 技術的負債
- エラーハンドリングの統一
- キャッシング戦略の改善
- パフォーマンス最適化
- セキュリティ強化

---

**最終更新**: 2024年
**バージョン**: 1.0.0