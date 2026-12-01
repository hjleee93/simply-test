import { useState } from 'react'
import type { TestResult } from '../../types/test'
import atlas from '../../lib/saju/atlas-bounds.json'

export default function SajuAvatar({ character, small = false }: { character: TestResult; small?: boolean }) {
  const src = character.characterImage?.trim() || character.saju?.atlasUrl?.trim() || ''
  const [failedSrc, setFailedSrc] = useState('')
  const isAtlas = !character.characterImage?.trim() && Boolean(src)
  const index = character.saju?.index ?? 0
  const original = character.saju?.atlasLayout === 'original'
  const [x, y, width, height] = original ? atlas.bounds[index] : [
    (index % 6) * atlas.width / 6, Math.floor(index / 6) * atlas.height / 10,
    atlas.width / 6, atlas.height / 10,
  ]
  const frameRatio = 10 / 9
  const clipWidth = Math.min(100, (width / height) / frameRatio * 100)
  const clipHeight = Math.min(100, frameRatio / (width / height) * 100)
  return (
    <div className={`relative mx-auto overflow-hidden rounded-2xl bg-[#fffaf1] ${small ? 'w-20' : 'w-full max-w-[300px]'}`}
      style={{ aspectRatio: '10 / 9' }} role="img" aria-label={character.title}>
      {src && failedSrc !== src ? (
        <div data-atlas-region={isAtlas ? [x, y, width, height].join(' ') : undefined}
          className="absolute overflow-hidden" style={isAtlas ? {
            width: clipWidth + '%', height: clipHeight + '%',
            left: (100 - clipWidth) / 2 + '%', top: (100 - clipHeight) / 2 + '%',
          } : { inset: 0 }}>
          <img src={src} alt="" onError={() => setFailedSrc(src)}
            style={isAtlas ? {
              position: 'absolute', width: atlas.width / width * 100 + '%', height: atlas.height / height * 100 + '%', maxWidth: 'none',
              left: -x / width * 100 + '%', top: -y / height * 100 + '%',
            } : { width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      ) : <div className="flex h-full flex-col items-center justify-center gap-1">
        <span className={small ? 'text-4xl' : 'text-7xl'} aria-hidden>{character.emoji}</span>
        {!small ? <span className="text-xs text-muted">{src ? '이미지를 불러오지 못했어요' : '캐릭터 이미지 등록 전'}</span> : null}
      </div>}
    </div>
  )
}
