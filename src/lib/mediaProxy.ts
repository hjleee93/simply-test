export const MEDIA_PROXY_PATH = '/api/media'
export const IMAGE_CDN_HOST = 'cdn.simply-test.co.kr'

/** 결과 이미지 저장은 브라우저가 CDN 그림을 다시 받아야 한다. 그 호스트만 프록시한다. */
export function allowedCdnUrl(raw: string | null): URL | null {
  if (!raw) return null

  let target: URL
  try {
    target = new URL(raw)
  } catch {
    return null
  }

  if (target.protocol !== 'https:' || target.hostname !== IMAGE_CDN_HOST) return null
  return target
}

export function fetchableImageUrl(resourceUrl: string): string {
  const allowed = allowedCdnUrl(resourceUrl)
  if (!allowed) return resourceUrl
  return `${MEDIA_PROXY_PATH}?url=${encodeURIComponent(allowed.href)}`
}
