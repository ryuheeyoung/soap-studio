interface IconProps {
  className?: string;
}

/**
 * @component
 * @description 16비트 픽셀 연필(수정) 아이콘
 */
export function PixelEditIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="10" y="2" width="3" height="2" fill="currentColor" />
      <rect x="11" y="3" width="3" height="2" fill="currentColor" />
      <rect x="9" y="4" width="3" height="2" fill="currentColor" />
      <rect x="7" y="6" width="3" height="2" fill="currentColor" />
      <rect x="5" y="8" width="3" height="2" fill="currentColor" />
      <rect x="3" y="10" width="3" height="2" fill="currentColor" />
      <rect x="2" y="12" width="2" height="2" fill="currentColor" />
      <rect x="9" y="3" width="1" height="1" fill="#FFFDF7" opacity="0.6" />
    </svg>
  );
}

/**
 * @component
 * @description 16비트 픽셀 휴지통(삭제) 아이콘
 */
export function PixelTrashIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="6" y="2" width="4" height="1" fill="currentColor" />
      <rect x="3" y="3" width="10" height="2" fill="currentColor" />
      <rect x="4" y="5" width="8" height="9" fill="currentColor" />
      <rect x="6" y="7" width="1" height="5" fill="#FFF1F3" />
      <rect x="9" y="7" width="1" height="5" fill="#FFF1F3" />
    </svg>
  );
}
