import { useState } from 'react'
import type { TestResult } from '../../types/test'

export default function SajuAvatar({ character, small = false }: { character: TestResult; small?: boolean }) {
  const src = character.characterImage?.trim() || character.saju?.atlasUrl?.trim() || ''
  const [failedSrc, setFailedSrc] = useState('')
  const isAtlas = !character.characterImage?.trim() && Boolean(src)
  const index = character.saju?.index ?? 0
  return (
    <div className={`relative mx-auto overflow-hidden rounded-2xl bg-[#fffaf1] ${small ? 'w-20' : 'w-full max-w-[300px]'}`}
      style={{ aspectRatio: '10 / 9' }} role="img" aria-label={character.title}>
      {src && failedSrc !== src ? (
        <img src={src} alt="" crossOrigin="anonymous" onError={() => setFailedSrc(src)}
          style={isAtlas ? {
            position: 'absolute', width: '600%', height: '1000%', maxWidth: 'none',
            left: `-${(index % 6) * 100}%`, top: `-${Math.floor(index / 6) * 100}%`,
          } : { width: '100%', height: '100%', objectFit: 'contain' }} />
      ) : <div className="flex h-full flex-col items-center justify-center gap-1">
        <span className={small ? 'text-4xl' : 'text-7xl'} aria-hidden>{character.emoji}</span>
        {!small ? <span className="text-xs text-muted">{src ? '이미지를 불러오지 못했어요' : '캐릭터 이미지 등록 전'}</span> : null}
      </div>}
    </div>
  )
}
