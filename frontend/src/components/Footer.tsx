import { SweetPointLogo } from './SweetPointLogo.tsx';

interface FooterProps {
  whatsappNumber: string | null;
  onSelectCategory: (slug: string | null) => void;
}

interface QuickLink {
  label: string;
  action: 'bandejas' | 'whatsapp';
  whatsappText?: string;
}

const QUICK_LINKS: QuickLink[] = [
  {
    label: 'Cotizar pastel',
    action: 'whatsapp',
    whatsappText: '¡Hola Sweet Point! Me gustaría cotizar un pastel.',
  },
  {
    label: 'Mesa de postres',
    action: 'whatsapp',
    whatsappText: '¡Hola Sweet Point! Quisiera información sobre mesa de postres.',
  },
  {
    label: 'Porciones de la semana',
    action: 'whatsapp',
    whatsappText: '¡Hola Sweet Point! ¿Cuáles son las porciones de la semana?',
  },
  {
    label: 'Bandejas personalizadas',
    action: 'bandejas',
  },
  {
    label: 'Agendar Sweet Break',
    action: 'whatsapp',
    whatsappText: '¡Hola Sweet Point! Quisiera agendar un Sweet Break.',
  },
  {
    label: 'Camuflaje y porciones',
    action: 'whatsapp',
    whatsappText: '¡Hola Sweet Point! Quisiera información sobre camuflaje y porciones.',
  },
];

function buildWhatsAppUrl(rawNumber: string | null, message: string): string | null {
  if (rawNumber === null) return null;
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function Footer({ whatsappNumber, onSelectCategory }: FooterProps) {
  const generalWhatsAppUrl = buildWhatsAppUrl(
    whatsappNumber,
    '¡Hola Sweet Point! Quisiera asesoría para mi pedido.',
  );

  return (
    <footer className="sp-footer" aria-labelledby="footer-heading">
      <div className="sp-footer__grid">
        <div className="sp-footer__intro">
          <p className="sp-footer__eyebrow">Asesoría personalizada</p>
          <h2 id="footer-heading" className="sp-footer__title">
            Hablemos de tu pedido
          </h2>
          <p className="sp-footer__copy">
            Cuéntanos la fecha, el tema y para cuántas personas.{' '}
            <strong>¡Te asesoramos gratis!</strong>
          </p>

          {generalWhatsAppUrl !== null && (
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary sp-footer__cta"
            >
              Escríbenos por WhatsApp
            </a>
          )}

          <div className="sp-footer__socials" aria-label="Redes y contacto">
            <a
              href="#como-ordenar"
              className="social-btn"
              aria-label="Cómo ordenar"
              title="¿Cómo ordenar?"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="2" />
                <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="Instagram de Sweet Point"
              title="Instagram"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
              </svg>
            </a>

            {generalWhatsAppUrl !== null && (
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn"
                aria-label="WhatsApp de Sweet Point"
                title="WhatsApp"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M20 11.5A8.5 8.5 0 0 1 7.6 19l-3.6 1 1-3.5A8.5 8.5 0 1 1 20 11.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.5 9.2c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.5-.1.7l-.5.6c.4.8 1.2 1.6 2 2l.6-.5c.2-.2.5-.2.7-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.4.8-.5.3-1.4.5-2.6.1-1.4-.5-3-1.9-3.9-3.4-.7-1.1-.7-2.2-.4-2.8Z"
                    fill="currentColor"
                  />
                </svg>
              </a>
            )}

            <a
              href="https://www.tiktok.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-btn"
              aria-label="TikTok de Sweet Point"
              title="TikTok"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M14.5 4v10.2a3.3 3.3 0 1 1-2.5-3.2V8.4a5.8 5.8 0 1 0 5 5.8V9.1a6.4 6.4 0 0 0 3.5 1V7.6a3.9 3.9 0 0 1-3.5-3.6h-2.5Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          </div>
        </div>

        <div className="sp-footer__right">
          <div className="sp-footer__brand">
            <SweetPointLogo size="lg" />
          </div>

          <div className="sp-footer__shortcuts">
            <h3 className="sp-footer__subtitle">Atajos rápidos</h3>
            <ul className="shortcut-grid">
              {QUICK_LINKS.map((item) => {
                if (item.action === 'bandejas') {
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        className="shortcut-link"
                        onClick={() => onSelectCategory('bandejas')}
                      >
                        <span>{item.label}</span>
                        <span className="shortcut-link__arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    </li>
                  );
                }

                const href = buildWhatsAppUrl(
                  whatsappNumber,
                  item.whatsappText ?? `¡Hola Sweet Point! Consulta sobre: ${item.label}`,
                );

                if (href === null) {
                  return (
                    <li key={item.label}>
                      <a href="#catalogo" className="shortcut-link">
                        <span>{item.label}</span>
                        <span className="shortcut-link__arrow" aria-hidden="true">
                          →
                        </span>
                      </a>
                    </li>
                  );
                }

                return (
                  <li key={item.label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shortcut-link"
                    >
                      <span>{item.label}</span>
                      <span className="shortcut-link__arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="sp-footer__bottom">
        <p>© {new Date().getFullYear()} Sweet Point · Santo Domingo, República Dominicana</p>
        <div className="sp-footer__bottom-links">
          <a href="#catalogo">Catálogo</a>
          <a href="#como-ordenar">¿Cómo ordenar?</a>
        </div>
      </div>
    </footer>
  );
}
