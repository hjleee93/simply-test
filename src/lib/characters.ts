/** 도트 스타일 캐릭터 경로 — 최적화된 로컬 이미지 사용 */
export const PIXEL_CHARACTER_DIR = '/characters/pixel'

/** CDN 폴백 (로컬에 없는 이미지용) */
export const PIXEL_CHARACTER_CDN = 'https://cdn.simply-test.co.kr/characters/pixel'

/** 워터마크용 소형 마스코트 아이콘 — 새싹 식물 (얼굴 없음) */
export const BRAND_SPROUT_PATH = '/brand-sprout.png'

/** 전체 로고 — 곰 캐릭터 + "Simply Test" + "심리테스트" 워드마크 한 장 */
export const BRAND_LOGO_PATH = '/brand-logo.png'

/** 로컬에 최적화된 이미지가 있는 캐릭터 ID 목록 */
const LOCAL_OPTIMIZED_CHARACTERS = new Set([
  'main_hero',
  'adapted',
  'steel',
  'subtle',
  'kkondae/main',
  'relationship/main',
  'workplace/survival',
  'jinsang/main',
])

export function pixelCharacterPath(id: string): string {
  if (LOCAL_OPTIMIZED_CHARACTERS.has(id)) {
    return `${PIXEL_CHARACTER_DIR}/${id}.png`
  }
  return `${PIXEL_CHARACTER_CDN}/${id}.png`
}

export function pixelCharacterWebpPath(id: string): string | null {
  if (LOCAL_OPTIMIZED_CHARACTERS.has(id)) {
    return `${PIXEL_CHARACTER_DIR}/${id}.webp`
  }
  return null
}

/** CDN base URL for character images */
const CDN_CHARACTER_BASE = 'https://cdn.simply-test.co.kr/characters/'

/**
 * 로컬에 최적화된 WebP 파일이 있는 캐릭터 폴더 목록.
 * CDN URL을 로컬 경로로 변환할 때 이 목록에 있는 폴더만 변환한다.
 * 새 테스트의 이미지를 로컬에 추가할 때 이 목록에 폴더명을 추가해야 한다.
 */
const LOCAL_WEBP_FOLDERS = new Set([
  'halloween-villains',
  'pepero-love',
  'meme-check',
])

function withoutQuery(url: string): { path: string; suffix: string } {
  const hash = url.indexOf('#')
  const base = hash === -1 ? url : url.slice(0, hash)
  const query = base.indexOf('?')
  if (query === -1) return { path: base, suffix: hash === -1 ? '' : url.slice(hash) }
  return { path: base.slice(0, query), suffix: base.slice(query) + (hash === -1 ? '' : url.slice(hash)) }
}

function getCdnFolderName(cdnUrl: string): string | null {
  if (!cdnUrl.startsWith(CDN_CHARACTER_BASE)) return null
  const relativePath = cdnUrl.slice(CDN_CHARACTER_BASE.length)
  const folderName = relativePath.split('/')[0]
  return folderName || null
}

/** 로컬에 같은 그림의 WebP가 있을 때만 그 경로를 돌려준다. */
function knownLocalWebp(pathname: string): string | null {
  if (!pathname.startsWith('/characters/') || !pathname.endsWith('.png')) return null
  const relative = pathname.slice('/characters/'.length, -'.png'.length)
  if (relative.startsWith('pixel/')) {
    const id = relative.slice('pixel/'.length)
    return LOCAL_OPTIMIZED_CHARACTERS.has(id) ? `${PIXEL_CHARACTER_DIR}/${id}.webp` : null
  }
  const folderName = relative.split('/')[0]
  if (folderName && LOCAL_WEBP_FOLDERS.has(folderName)) {
    return `${pathname.slice(0, -'.png'.length)}.webp`
  }
  return null
}

/**
 * WebP를 쓸 수 있는 경우만 경로를 돌려준다. 올린 PNG는 WebP가 없으므로 null이다.
 * - 이미 WebP면 그대로
 * - CDN/로컬 PNG 중 로컬 WebP가 있는 폴더·픽셀 캐릭터만 변환
 * - pixel 캐릭터 id는 로컬 WebP가 있을 때만
 */
export function resolveCharacterWebp(value: string): string | null {
  const { path } = withoutQuery(value)
  if (path.endsWith('.webp')) return value
  if (path.startsWith(CDN_CHARACTER_BASE)) {
    return knownLocalWebp(path.replace(CDN_CHARACTER_BASE, '/characters/'))
  }
  if (/^https?:\/\//.test(value)) return null
  if (path.startsWith('/characters/')) return knownLocalWebp(path)
  if (value.startsWith('/')) return null
  return pixelCharacterWebpPath(value)
}

/**
 * 썸네일 캐릭터 값을 이미지 경로로 변환한다.
 * - CDN URL (cdn.simply-test.co.kr/characters/...) → 로컬에 WebP가 있는 폴더만 로컬로 변환, 나머지는 CDN URL 유지
 * - http(s):// 외부 URL → 그대로 사용
 * - / 로 시작하는 절대 경로 → 그대로 사용
 * - 그 외 pixel 캐릭터 id → 로컬 또는 CDN 경로
 */
export function resolveCharacterImage(value: string): string {
  if (value.startsWith(CDN_CHARACTER_BASE) && value.endsWith('.png')) {
    const folderName = getCdnFolderName(value)
    if (folderName && LOCAL_WEBP_FOLDERS.has(folderName)) {
      return value.replace(CDN_CHARACTER_BASE, '/characters/')
    }
    return value
  }
  if (/^https?:\/\//.test(value) || value.startsWith('/')) return value
  return pixelCharacterPath(value)
}

export function brandCharacterPath(): string {
  return BRAND_SPROUT_PATH
}

export function brandLogoPath(): string {
  return BRAND_LOGO_PATH
}
