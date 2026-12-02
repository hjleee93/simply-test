import type { AdminImageKind } from './imageUpload'

const MAX_EDGE: Record<AdminImageKind, number> = {
  thumbnail: 1200,
  og: 1200,
  question: 1200,
}

/** 관리자 업로드 전에 긴 변 1200px WebP로 줄인다. 이미 작으면 원본을 그대로 둔다. */
export async function prepareAdminImage(
  file: File,
  kind: AdminImageKind,
  optimize = true,
): Promise<File> {
  if (!optimize || !file.type.startsWith('image/')) return file

  const bitmap = await createImageBitmap(file)
  try {
    const maxEdge = MAX_EDGE[kind]
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    if (scale === 1 && file.type === 'image/webp' && file.size < 180 * 1024) return file

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return file
    context.drawImage(bitmap, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', kind === 'og' ? 0.82 : 0.76)
    })
    if (!blob || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([blob], `${name}.webp`, { type: 'image/webp' })
  } finally {
    bitmap.close()
  }
}
