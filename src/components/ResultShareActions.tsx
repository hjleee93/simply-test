import { useEffect, useState, type RefObject } from 'react'
import { cn } from '../lib/cn'
import { DownloadIcon, KakaoIcon, LinkIcon, ShareIcon } from './icons'
import {
  buildResultFilename,
  captureElementAsPng,
  copyLink,
  downloadImage,
  isShareCancel,
  needsManualImageSave,
  shareImage,
  shareLink,
} from '../lib/shareResult'
import { isKakaoShareEnabled, shareToKakao } from '../lib/kakaoShare'
import { trackShare } from '../lib/analytics'
import { ui } from '../lib/ui'

interface ResultShareActionsProps {
  shareRef: RefObject<HTMLDivElement | null>
  thresholdPercent: number
  resultTitle: string
  shareText: string
  shareTitle?: string
  testId: string
  resultId?: string
}

export default function ResultShareActions({
  shareRef,
  thresholdPercent,
  resultTitle,
  shareText,
  shareTitle = '테스트 결과',
  testId,
  resultId,
}: ResultShareActionsProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const capture = async () => {
    if (!shareRef.current) return null
    return captureElementAsPng(shareRef.current)
  }

  const openPreview = (blob: Blob) => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(blob)
    })
    setPreviewBlob(blob)
  }

  const closePreview = () => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setPreviewBlob(null)
  }

  const handleSave = async () => {
    setIsSaving(true)
    setMessage(null)

    try {
      const blob = await capture()
      if (!blob) return

      const filename = buildResultFilename(thresholdPercent, resultTitle)

      if (needsManualImageSave()) {
        openPreview(blob)
        setMessage('이미지를 길게 눌러 앨범에 저장하세요')
        trackShare('download', testId, resultId)
        return
      }

      downloadImage(blob, filename)
      trackShare('download', testId, resultId)
      setMessage('저장 완료! 갤러리에서 확인해보세요')
    } catch {
      setMessage('앗, 저장이 안 됐어요. 다시 눌러주세요')
    } finally {
      setIsSaving(false)
    }
  }

  const saveCapturedImage = (blob: Blob) => {
    const filename = buildResultFilename(thresholdPercent, resultTitle)

    if (needsManualImageSave()) {
      openPreview(blob)
      setMessage('이미지를 길게 눌러 앨범에 저장하세요')
      trackShare('download', testId, resultId)
      return
    }

    downloadImage(blob, filename)
    trackShare('download', testId, resultId)
    setMessage('공유가 안 돼서 저장해드렸어요!')
  }

  const handleShare = async () => {
    setIsSaving(true)
    setMessage(null)
    let blob: Blob | null = null

    try {
      blob = await capture()
      if (!blob) return

      const filename = buildResultFilename(thresholdPercent, resultTitle)
      const shared = await shareImage(blob, filename, {
        title: shareTitle,
        text: shareText,
      })

      if (shared) {
        trackShare('web_share', testId, resultId)
        return
      }

      saveCapturedImage(blob)
    } catch (error) {
      if (isShareCancel(error)) return
      if (blob) {
        saveCapturedImage(blob)
        return
      }
      await handleSave()
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyLink = async () => {
    const url = window.location.href
    const shared = await shareLink({
      title: shareTitle,
      text: shareText,
      url,
    })

    if (shared) {
      trackShare('web_share', testId, resultId)
      return
    }

    const copied = await copyLink(url)
    if (copied) {
      trackShare('link_copy', testId, resultId)
      setMessage('링크가 복사되었어요!')
    } else {
      setMessage('복사 실패… 주소창에서 복사해 주세요')
    }
  }

  const handleKakaoShare = async () => {
    setMessage(null)

    try {
      const imageUrl =
        document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? ''
      const shared = await shareToKakao({
        title: shareTitle,
        description: shareText,
        imageUrl,
        url: window.location.href,
      })

      if (shared) {
        trackShare('kakao', testId, resultId)
      } else {
        setMessage('카카오톡 공유를 사용할 수 없어요')
      }
    } catch {
      setMessage('카카오톡 공유 실패… 다시 눌러주세요')
    }
  }

  const handlePreviewShare = async () => {
    if (!previewBlob) return

    try {
      const filename = buildResultFilename(thresholdPercent, resultTitle)
      const shared = await shareImage(previewBlob, filename, {
        title: shareTitle,
        text: shareText,
      })
      if (shared) {
        trackShare('web_share', testId, resultId)
      } else {
        setMessage('이 브라우저에서는 길게 눌러 저장해야 해요')
      }
    } catch (error) {
      if (isShareCancel(error)) return
      setMessage('공유 실패… 이미지를 길게 눌러 저장해 주세요')
    }
  }

  const kakaoEnabled = isKakaoShareEnabled()

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className={ui.btnPrimary}
        onClick={handleShare}
        disabled={isSaving}
      >
        {isSaving ? (
          '이미지 만드는 중…'
        ) : (
          <>
            <ShareIcon className="h-[18px] w-[18px]" />
            결과 이미지로 자랑하기
          </>
        )}
      </button>
      <div className={cn('grid gap-2', kakaoEnabled ? 'grid-cols-3' : 'grid-cols-2')}>
        {kakaoEnabled ? (
          <button
            type="button"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-md bg-[#FEE500] px-2 text-sm font-bold text-[#391b1b] transition-colors hover:bg-[#f5dc00]"
            onClick={handleKakaoShare}
            disabled={isSaving}
          >
            <KakaoIcon className="h-[18px] w-[18px]" />
            카톡
          </button>
        ) : null}
        <button
          type="button"
          className={cn(ui.btnSecondary, 'h-11 px-2 text-sm')}
          onClick={handleCopyLink}
          disabled={isSaving}
        >
          <LinkIcon className="h-[18px] w-[18px]" />
          링크
        </button>
        <button
          type="button"
          className={cn(ui.btnSecondary, 'h-11 px-2 text-sm')}
          onClick={handleSave}
          disabled={isSaving}
        >
          <DownloadIcon className="h-[18px] w-[18px]" />
          저장
        </button>
      </div>
      {message ? <p className="text-center text-sm font-semibold text-muted">{message}</p> : null}

      {previewUrl ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink/80 p-4">
          <div className="mx-auto flex h-full w-full max-w-[480px] flex-col gap-3">
            <p className="pt-2 text-center text-sm font-bold text-white">
              이미지를 길게 눌러 앨범에 저장하세요
            </p>
            <div className="min-h-0 flex-1 overflow-auto rounded-2xl bg-cream">
              <img src={previewUrl} alt="테스트 결과" className="mx-auto w-full" />
            </div>
            <div className="grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)]">
              <button type="button" className={ui.btnPrimary} onClick={handlePreviewShare}>
                공유해서 저장
              </button>
              <button type="button" className={ui.btnSecondary} onClick={closePreview}>
                닫기
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
