interface IconProps {
  className?: string;
}

/**
 * @component
 * @description 16비트 픽셀 비누 아이콘 (상단 헤더용)
 */
export function PixelSoapIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="12" height="8" fill="#F472B6" />
      <rect x="3" y="4" width="10" height="1" fill="#FBCFE8" />
      <rect x="3" y="6" width="10" height="2" fill="#F9A8D4" />
      <rect x="2" y="12" width="12" height="1" fill="#BE185D" />
      <rect x="11" y="2" width="2" height="2" fill="#E0F2FE" />
      <rect x="13" y="1" width="1" height="1" fill="#FFFFFF" />
      <rect x="4" y="2" width="1" height="1" fill="#E0F2FE" />
    </svg>
  );
}

/**
 * @component
 * @description 16비트 픽셀 공방(홈) 아이콘
 */
export function PixelHomeIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="7" y="2" width="2" height="2" fill="currentColor" />
      <rect x="5" y="4" width="6" height="2" fill="currentColor" />
      <rect x="3" y="6" width="10" height="2" fill="currentColor" />
      <rect x="4" y="8" width="8" height="6" fill="currentColor" />
      <rect x="7" y="10" width="2" height="4" fill="#5C3D2E" />
    </svg>
  );
}

/**
 * @component
 * @description 16비트 픽셀 마도서(레시피) 아이콘
 */
export function PixelBookIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="3" y="2" width="10" height="12" fill="currentColor" />
      <rect x="4" y="3" width="2" height="10" fill="#5C3D2E" opacity="0.35" />
      <rect x="7" y="5" width="4" height="1" fill="#5C3D2E" />
      <rect x="7" y="7" width="4" height="1" fill="#5C3D2E" />
      <rect x="7" y="9" width="3" height="1" fill="#5C3D2E" />
    </svg>
  );
}

/**
 * @component
 * @description 16비트 픽셀 조합대(계산기) 플라스크 아이콘
 */
export function PixelCauldronIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="6" y="2" width="4" height="2" fill="currentColor" />
      <rect x="7" y="4" width="2" height="2" fill="currentColor" />
      <rect x="4" y="6" width="8" height="2" fill="currentColor" />
      <rect x="3" y="8" width="10" height="5" fill="currentColor" />
      <rect x="5" y="13" width="6" height="1" fill="currentColor" />
      <rect x="5" y="9" width="2" height="2" fill="#FFFDF7" opacity="0.7" />
    </svg>
  );
}

/**
 * @component
 * @description 16비트 픽셀 창고(재료) 병 아이콘
 */
export function PixelFlaskIcon({ className = 'h-5 w-5' }: IconProps) {
  return (
    <svg
      className={`pixel-svg ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="10" height="3" fill="currentColor" />
      <rect x="4" y="6" width="8" height="8" fill="currentColor" />
      <rect x="6" y="8" width="4" height="2" fill="#5C3D2E" />
      <rect x="7" y="10" width="2" height="2" fill="#5C3D2E" />
    </svg>
  );
}
