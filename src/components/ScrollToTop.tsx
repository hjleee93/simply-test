import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * BrowserRouter는 페이지를 옮겨도 스크롤을 그대로 둔다.
 * 목록 아래쪽에서 카드를 누르면 상세 화면이 중간부터 보이던 문제를 막는다.
 * - 뒤로가기(POP)는 브라우저가 이전 위치를 되돌리도록 건드리지 않는다.
 * - 경로가 같고 쿼리만 바뀐 경우(카테고리 탭 등)는 스크롤을 유지한다.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const prevPathname = useRef(pathname)

  useLayoutEffect(() => {
    if (prevPathname.current === pathname) return
    prevPathname.current = pathname
    if (navigationType === 'POP') return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, navigationType])

  return null
}
