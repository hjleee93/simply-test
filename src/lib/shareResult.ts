import { fetchableImageUrl } from './mediaProxy'

const CAPTURE_FONT =
  '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif'

const TRANSPARENT_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

function isIos() {
  const ua = navigator.userAgent
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function isInAppBrowser() {
  return /KAKAOTALK|Instagram|FBAN|FBAV|FBIOS|Line\/|NAVER|everytime|Barcelona/i.test(
    navigator.userAgent,
  )
}

/** iOS·인앱은 a[download]가 현재 페이지를 blob으로 바꿔 빈 화면처럼 보임 */
export function needsManualImageSave() {
  return isIos() || isInAppBrowser()
}

function canvasBackground(node: HTMLElement) {
  const color = getComputedStyle(node).backgroundColor
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return '#f9f9fa'
  return color
}

function waitForImages(node: HTMLElement) {
  const images = [...node.querySelectorAll('img')]

  return Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  )
}

function displayedImageUrl(img: HTMLImageElement) {
  return img.currentSrc || img.src
}

function readBlobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** CDN 그림은 CORS가 없어 캡처가 통째로 실패한다. 저장 전에 data URL로 바꿔 둔다. */
async function imageDataUrl(url: string) {
  if (!url || url.startsWith('data:')) return url || TRANSPARENT_PIXEL

  try {
    const response = await fetch(fetchableImageUrl(url))
    if (!response.ok) return TRANSPARENT_PIXEL
    const type = response.headers.get('content-type') ?? ''
    if (!type.startsWith('image/')) return TRANSPARENT_PIXEL
    const blob = await response.blob()
    if (!blob.size) return TRANSPARENT_PIXEL
    return await readBlobAsDataUrl(blob)
  } catch {
    return TRANSPARENT_PIXEL
  }
}

function clearPictureSources(img: HTMLImageElement) {
  const picture = img.parentElement
  if (picture?.tagName !== 'PICTURE') return
  picture.querySelectorAll('source').forEach((source) => {
    source.removeAttribute('srcset')
    source.removeAttribute('src')
  })
}

export async function captureElementAsPng(node: HTMLElement): Promise<Blob> {
  const { toBlob, toPng } = await import('html-to-image')

  await document.fonts.ready.catch(() => undefined)
  await waitForImages(node)

  const width = Math.ceil(node.scrollWidth || node.getBoundingClientRect().width)
  const height = Math.ceil(node.scrollHeight || node.getBoundingClientRect().height)
  const urls = [...node.querySelectorAll('img')].map(displayedImageUrl)

  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-10000px;top:0;pointer-events:none;'
  const clone = node.cloneNode(true) as HTMLElement
  clone.style.fontFamily = CAPTURE_FONT
  clone.style.width = `${width}px`
  host.appendChild(clone)
  document.body.appendChild(host)

  try {
    const images = [...clone.querySelectorAll('img')]
    await Promise.all(
      images.map(async (img, index) => {
        img.removeAttribute('srcset')
        img.src = await imageDataUrl(urls[index] ?? '')
        clearPictureSources(img)
      }),
    )

    const options = {
      pixelRatio: 2,
      backgroundColor: canvasBackground(node),
      width,
      height,
      skipFonts: true,
      onImageErrorHandler: () => undefined,
    }

    const blob = await toBlob(clone, options)
    if (blob && blob.size > 1000) return blob

    const dataUrl = await toPng(clone, options)
    const response = await fetch(dataUrl)
    return response.blob()
  } finally {
    host.remove()
  }
}

export function downloadImage(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function isShareCancel(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  )
}

export async function shareImage(
  blob: Blob,
  filename: string,
  options: { title: string; text: string },
): Promise<boolean> {
  const file = new File([blob], filename, { type: 'image/png' })

  if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
    return false
  }

  try {
    await navigator.share({
      title: options.title,
      text: options.text,
      files: [file],
    })
    return true
  } catch (error) {
    if (isShareCancel(error)) throw error
  }

  // 글자와 파일을 같이 넘기면 거절하는 브라우저가 있다. 파일만 다시 시도한다.
  try {
    await navigator.share({ files: [file] })
    return true
  } catch (error) {
    if (isShareCancel(error)) throw error
    return false
  }
}

export function buildResultFilename(thresholdPercent: number, resultTitle: string) {
  const safeTitle = resultTitle.replace(/\s+/g, '-')
  return `simply-test-${thresholdPercent}%-${safeTitle}.png`
}

export async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = url
    textarea.style.cssText = 'position:fixed;left:-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const result = document.execCommand('copy')
    document.body.removeChild(textarea)
    return result
  }
}

export async function shareLink(options: {
  title: string
  text: string
  url: string
}): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share(options)
      return true
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return true
    }
  }
  return false
}
