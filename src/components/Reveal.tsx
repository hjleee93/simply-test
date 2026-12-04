import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/cn'

interface RevealProps {
  children: ReactNode
  /** 같은 줄의 카드를 조금씩 늦게 띄울 때 (ms) */
  delay?: number
  className?: string
  as?: 'div' | 'section' | 'li'
}

/** 화면에 들어올 때 한 번 살짝 떠오르며 나타난다. 동작 줄이기 설정이면 바로 보인다. */
export default function Reveal({ children, delay = 0, className, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')
  // 첫 화면(또는 탭 전환 직후) 이미 보이는 요소는 투명→등장 애니메이션 없이 바로 그린다.
  // 모바일에서 첫 화면 카드가 한 박자 늦게 떠오르던 어색함과 LCP 지연을 막는다.
  const [instant, setInstant] = useState(false)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0) {
      setInstant(true)
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref as never}
      className={cn('reveal', visible && (instant ? 'is-instant' : 'is-visible'), className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
