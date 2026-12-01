import type { ReactNode } from 'react'

export default function SajuItemGlyph({ name }: { name: string }) {
  const art = GLYPHS[name]
  if (!art) return null
  return <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden>{art}</svg>
}

const GLYPHS: Record<string, ReactNode> = {
  '초록 키링': <>
    <circle cx="34" cy="30" r="16" fill="none" stroke="#2f8a52" strokeWidth="6" />
    <rect x="46" y="38" width="8" height="10" rx="2" fill="#d7b15a" />
    <path d="M50 48c8 2 16 10 14 20-8-2-16-8-14-20z" fill="#3fa866" />
    <path d="M58 54c6 4 10 12 6 18" fill="none" stroke="#1f6b3a" strokeWidth="2" />
  </>,
  '나무 책갈피': <>
    <path d="M24 10h28c2 0 4 2 4 4v56l-18-8-18 8V14c0-2 2-4 4-4z" fill="#c9894a" />
    <path d="M30 10v56" stroke="#a86b32" strokeWidth="2" />
    <path d="M32 24h16M32 32h16M32 40h10" stroke="#f3ddc0" strokeWidth="2" strokeLinecap="round" />
  </>,
  '잎사귀 스티커': <>
    <rect x="12" y="14" width="56" height="52" rx="10" fill="#f4ffe8" stroke="#7dbe55" strokeWidth="3" strokeDasharray="5 4" />
    <path d="M40 22c12 6 18 18 14 32-14-4-24-14-14-32z" fill="#5eaf45" />
    <path d="M40 24c-2 12-2 22 0 30" stroke="#2f7a32" strokeWidth="2" />
  </>,
  '주황색 파우치': <>
    <path d="M18 30h44v34a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8V30z" fill="#ff8a3d" />
    <path d="M18 30c0-10 10-16 22-16s22 6 22 16" fill="#ffb067" />
    <rect x="22" y="36" width="36" height="6" rx="3" fill="#ffe1c4" />
    <circle cx="40" cy="52" r="4" fill="#fff4ea" />
  </>,
  '해 모양 배지': <>
    <circle cx="40" cy="40" r="14" fill="#ffb703" />
    <circle cx="40" cy="40" r="8" fill="#fff3c4" />
    {Array.from({ length: 8 }, (_, index) => {
      const angle = index * 45 * Math.PI / 180
      return <line key={index} x1={40 + Math.cos(angle) * 18} y1={40 + Math.sin(angle) * 18} x2={40 + Math.cos(angle) * 28} y2={40 + Math.sin(angle) * 28} stroke="#ff8c1a" strokeWidth="4" strokeLinecap="round" />
    })}
  </>,
  '코랄색 머리끈': <>
    <ellipse cx="40" cy="42" rx="22" ry="16" fill="none" stroke="#ff7f73" strokeWidth="10" />
    <ellipse cx="40" cy="42" rx="12" ry="7" fill="none" stroke="#ffd0c8" strokeWidth="3" />
    <circle cx="58" cy="34" r="6" fill="#ff9a8a" />
  </>,
  '베이지색 파우치': <>
    <path d="M16 28h48l-4 40a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6l-4-40z" fill="#e6d3b0" />
    <path d="M16 28h48v10H16z" fill="#c9b089" />
    <path d="M34 18h12v12H34z" fill="#f4e7cf" stroke="#b89a6a" strokeWidth="2" />
    <circle cx="40" cy="50" r="3" fill="#8d6b43" />
  </>,
  '컵 받침': <>
    <ellipse cx="40" cy="46" rx="28" ry="16" fill="#f0d8b0" />
    <ellipse cx="40" cy="46" rx="18" ry="9" fill="none" stroke="#c9a27a" strokeWidth="3" />
    <ellipse cx="40" cy="34" rx="16" ry="8" fill="#fffaf3" stroke="#d7b48a" strokeWidth="3" />
  </>,
  '작은 메모장': <>
    <rect x="18" y="12" width="44" height="56" rx="4" fill="#fffdf8" stroke="#d8c7a2" strokeWidth="3" />
    <path d="M18 12h12v56H22a4 4 0 0 1-4-4V12z" fill="#f2c14e" />
    <path d="M36 28h18M36 38h18M36 48h12" stroke="#c3b498" strokeWidth="2" strokeLinecap="round" />
  </>,
  '은색 클립': <>
    <path d="M30 14h16c8 0 12 6 12 14v22c0 10-8 16-18 16s-18-6-18-16V28" fill="none" stroke="#8b93a0" strokeWidth="6" strokeLinecap="round" />
    <path d="M30 24v24c0 6 4 10 10 10s10-4 10-10V30" fill="none" stroke="#d5dae2" strokeWidth="4" strokeLinecap="round" />
  </>,
  '금속 펜': <>
    <path d="M22 58l28-40 8 6L30 64z" fill="#c5ccd6" />
    <path d="M50 18l8 6-4 4-8-6z" fill="#8d96a3" />
    <path d="M22 58l8 6-6 4-8-4z" fill="#e8a23a" />
    <path d="M34 42l10-14" stroke="#fff" strokeWidth="2" />
  </>,
  '체크리스트 카드': <>
    <rect x="14" y="12" width="52" height="56" rx="6" fill="#f7f4ff" stroke="#b9a8e0" strokeWidth="3" />
    <rect x="22" y="24" width="8" height="8" rx="2" fill="#7d6bb5" />
    <path d="M24 28l2 2 4-4" fill="none" stroke="#fff" strokeWidth="2" />
    <rect x="22" y="40" width="8" height="8" rx="2" fill="none" stroke="#b9a8e0" strokeWidth="2" />
    <path d="M36 28h20M36 44h20M36 56h14" stroke="#8d7cb8" strokeWidth="2" strokeLinecap="round" />
  </>,
  '파란 컵': <>
    <path d="M18 22h36l-4 36a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8l-4-36z" fill="#4aa3e0" />
    <path d="M22 22h28l-2 16H24z" fill="#d9f2ff" />
    <path d="M54 30h8a8 8 0 0 1 0 16h-6" fill="none" stroke="#2f7fb8" strokeWidth="4" />
    <ellipse cx="36" cy="22" rx="16" ry="5" fill="#7ec8f0" />
  </>,
  '물결 키링': <>
    <circle cx="28" cy="24" r="12" fill="none" stroke="#3d8eb8" strokeWidth="5" />
    <rect x="36" y="32" width="7" height="8" rx="2" fill="#f2c14e" />
    <path d="M34 42c8 0 10 6 18 6s10-6 16-4" fill="none" stroke="#2f6f96" strokeWidth="5" strokeLinecap="round" />
    <path d="M36 54c8 0 10 6 16 6s8-4 14-2" fill="none" stroke="#7ec8e8" strokeWidth="5" strokeLinecap="round" />
  </>,
  '남색 손수건': <>
    <path d="M40 12l26 26-26 30L14 38z" fill="#243e78" />
    <path d="M40 18l16 16-16 18L24 34z" fill="#3e629e" />
    <path d="M28 36h24" stroke="#d7e4f8" strokeWidth="2" />
  </>,
}
