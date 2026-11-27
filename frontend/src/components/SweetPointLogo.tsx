interface SweetPointLogoProps {
  size?: 'sm' | 'lg';
}

export function SweetPointLogo({ size = 'lg' }: SweetPointLogoProps) {
  return (
    <div className={`sp-logo sp-logo--${size}`} aria-label="Sweet Point">
      <div className="sp-logo__words">
        <span className="sp-logo__sweet">Sweet</span>
        <span className="sp-logo__point">POINT</span>
      </div>
      <svg
        className="sp-logo__mark"
        viewBox="0 0 64 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Pin de chocolate */}
        <path
          d="M32 3C16.536 3 4 15.536 4 31c0 17.5 19.5 34.5 25.8 40.6a3.1 3.1 0 0 0 4.4 0C40.5 65.5 60 48.5 60 31 60 15.536 47.464 3 32 3Z"
          fill="#4E260D"
        />
        {/* Espiral cremosa */}
        <path
          d="M32 13c-9.94 0-18 8.06-18 18s8.06 18 18 18c7.73 0 14-6.27 14-14 0-6.08-4.92-11-11-11-4.42 0-8 3.58-8 8 0 2.76 2.24 5 5 5 1.66 0 3-1.34 3-3"
          stroke="#FFF8F3"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Onda de chocolate derretido en la punta */}
        <path
          d="M23.5 55.5c2 3 4.2 3 6.2 0s4.2-3 6.2 0 3.2 2.2 4.6 0"
          stroke="#FFF8F3"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Base */}
        <ellipse cx="32" cy="73.5" rx="9" ry="2" fill="#4E260D" />
      </svg>
    </div>
  );
}
