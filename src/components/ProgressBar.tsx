interface ProgressBarProps {
  current: number
  total: number
  theme?: 'default' | 'halloween' | 'meme'
  /** 숫자 없이 굵은 막대만. 시험 화면 헤더 아래에 쓴다 */
  bare?: boolean
}

export default function ProgressBar({ current, total, theme = 'default', bare = false }: ProgressBarProps) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0
  const isHalloween = theme === 'halloween'
  const isMeme = theme === 'meme'

  if (bare && !isMeme && !isHalloween) {
    return (
      <div className="relative h-2 rounded-full bg-[#ececf1]">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
        <span
          aria-hidden
          className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white bg-accent"
          style={{ left: `clamp(0px, calc(${percent}% - 7px), calc(100% - 14px))` }}
        />
      </div>
    )
  }

  if (isMeme) {
    return (
      <div className="border-2 border-ink bg-[#f7f3ea] px-4 py-3">
        <div className="mb-2 flex justify-between text-xs font-black text-ink">
          <span>
            {current} / {total} 문제
          </span>
          <span>{percent}%</span>
        </div>
        <div className="h-2.5 overflow-hidden border border-ink bg-white">
          <div
            className="h-full bg-ink transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    )
  }

  return (
    <div>
      <div
        className={`mb-2 flex justify-between text-xs font-bold ${
          isHalloween ? 'text-[#b9a3cf]' : 'text-muted'
        }`}
      >
        <span>
          {current} / {total} 문항
        </span>
        <span>{percent}%</span>
      </div>
      <div
        className={`h-1 overflow-hidden ${isHalloween ? 'bg-[#39205b]' : 'bg-cream-dark'}`}
      >
        <div
          className={`h-full transition-[width] duration-300 ${
            isHalloween ? 'bg-[#ff942f]' : 'bg-accent'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
