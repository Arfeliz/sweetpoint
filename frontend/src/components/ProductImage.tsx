import { useState } from 'react';

interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (src === null || failed) {
    return (
      <div className={`product-image product-image--fallback ${className}`} role="img" aria-label={alt}>
        <svg className="product-image__tray" viewBox="0 0 64 48" fill="none" aria-hidden="true">
          <path d="M6 34h52l-5 8H11l-5-8Z" fill="#4E260D" />
          <path d="M12 31h40" stroke="#68433A" strokeWidth="3" strokeLinecap="round" />
          <rect x="16" y="18" width="16" height="11" rx="3" fill="#F26A8D" />
          <path d="M16 22h16" stroke="#FFF8F3" strokeWidth="2" />
          <circle cx="42" cy="22" r="7" fill="#68433A" />
          <path d="M49 20h3a3 3 0 0 1 0 6h-3" stroke="#68433A" strokeWidth="2.5" />
        </svg>
        <span className="product-image__brand">Sweet Point</span>
      </div>
    );
  }

  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
