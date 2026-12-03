import { DUAL_THUMBNAIL, DUAL_THUMBNAIL_SIZE, DUAL_THUMBNAIL_WEBP } from '../../lib/saju/dual-content'

/** 꾹꾹체를 이미지에 조판해 폰트 파일을 웹에 배포하지 않는다. */
export default function SajuDualThumbnail({ priority = false }: { priority?: boolean }) {
  return <picture className="block size-full" aria-hidden>
    <source srcSet={DUAL_THUMBNAIL_WEBP} type="image/webp" />
    <img src={DUAL_THUMBNAIL} alt="" width={DUAL_THUMBNAIL_SIZE} height={DUAL_THUMBNAIL_SIZE}
      loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : 'low'}
      className="size-full object-contain transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04]" />
  </picture>
}
