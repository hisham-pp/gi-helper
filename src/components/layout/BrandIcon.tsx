interface BrandIconProps {
  /** Intrinsic size hint in px; set the rendered size with `className`. */
  size?: number;
  className?: string;
}

/**
 * The GI Helper icon: the same image as the browser tab and app icons.
 * Uses right-sized WebP assets with srcSet so header icons (32px / 2x) stay ~1 KB.
 */
export function BrandIcon({ size = 32, className = "" }: BrandIconProps) {
  const src = size <= 48 ? "/icons/icon-64.webp" : "/icons/icon-192.webp";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet="/icons/icon-32.webp 32w, /icons/icon-64.webp 64w, /icons/icon-96.webp 96w, /icons/icon-192.webp 192w"
      sizes={`${size}px`}
      alt=""
      width={size}
      height={size}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}
