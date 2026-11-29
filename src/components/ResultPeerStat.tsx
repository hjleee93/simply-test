import { cn } from '../lib/cn'

export default function ResultPeerStat({
  percent,
  className,
  variant = 'inline',
}: {
  percent?: number | null
  className?: string
  variant?: 'inline' | 'badge'
}) {
  if (percent == null) return null

  if (variant === 'badge') {
    return (
      <p className={cn('mt-4 text-center', className)}>
        <span className="inline-flex items-baseline gap-1 rounded-full bg-accent px-3 py-1.5 text-[13px] font-bold text-white">
          <span className="text-base font-black">{percent}%</span>
          <span>가 같은 결과</span>
        </span>
      </p>
    )
  }

  return (
    <p className={cn('mt-3 text-center text-[13px] font-bold leading-snug text-accent', className)}>
      이 테스트를 한 사람 중 {percent}%가 같은 결과예요
    </p>
  )
}
