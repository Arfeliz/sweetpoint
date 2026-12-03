import { useMemo, useState } from 'react';
import type { Category, StoreSettings } from '../types/index.ts';
import { buildWhatsAppUrl } from '../utils/whatsapp.ts';

interface HeroProps {
  categories: Category[];
  settings: StoreSettings | null;
  loading: boolean;
  onSelectCategory: (slug: string) => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  bandejas: '🎁',
  cajitas: '📦',
  extras: '🌹',
  ofertas: '🏷️',
};

const DEFAULT_TAGLINE = 'Desayunos, bandejas y cajitas hechas con amor en Santo Domingo';

function ProfilePhoto({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);

  if (src === null || failed) {
    return (
      <div className="link-hub__avatar link-hub__avatar--fallback" aria-hidden="true">
        <span>SP</span>
      </div>
    );
  }

  return (
    <img
      className="link-hub__avatar"
      src={src}
      alt="Foto de Sweet Point"
      width={112}
      height={112}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

export function Hero({ categories, settings, loading, onSelectCategory }: HeroProps) {
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    '¡Hola Sweet Point! Quisiera información para hacer un pedido.',
  );

  const orderedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
      ),
    [categories],
  );

  return (
    <header className="link-hub" aria-labelledby="hero-title">
      <div className="link-hub__card">
        <ProfilePhoto key={settings?.profileImageUrl ?? 'none'} src={settings?.profileImageUrl ?? null} />

        <h1 id="hero-title" className="link-hub__name">
          Sweet <span>Point</span>
        </h1>
        <p className="link-hub__tagline">{settings?.tagline ?? DEFAULT_TAGLINE}</p>

        <nav className="link-hub__links" aria-label="Atajos del catálogo">
          {loading &&
            Array.from({ length: 3 }, (_, index) => (
              <span key={index} className="link-hub__btn link-hub__btn--skeleton" aria-hidden="true" />
            ))}

          {orderedCategories.map((category) => {
            const isOffer = category.slug === 'ofertas';
            const subtitle = isOffer
              ? 'Promociones vigentes'
              : category.includesDelivery
                ? 'Incluye delivery'
                : 'Ver opciones';

            return (
              <button
                key={category.id}
                type="button"
                className={`link-hub__btn ${isOffer ? 'link-hub__btn--offer' : ''}`}
                onClick={() => onSelectCategory(category.slug)}
              >
                <span className="link-hub__icon" aria-hidden="true">
                  {CATEGORY_ICONS[category.slug] ?? '🧁'}
                </span>
                <span className="link-hub__label">
                  {category.name}
                  <small>{subtitle}</small>
                </span>
                <span className="link-hub__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            );
          })}

          {!loading && (
            <a href="#como-ordenar" className="link-hub__btn link-hub__btn--light">
              <span className="link-hub__icon" aria-hidden="true">
                📝
              </span>
              <span className="link-hub__label">¿Cómo ordenar?</span>
              <span className="link-hub__arrow" aria-hidden="true">
                →
              </span>
            </a>
          )}

          {whatsappUrl !== null && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-hub__btn link-hub__btn--pink"
            >
              <span className="link-hub__icon" aria-hidden="true">
                💬
              </span>
              <span className="link-hub__label">Escríbenos por WhatsApp</span>
              <span className="link-hub__arrow" aria-hidden="true">
                →
              </span>
            </a>
          )}
        </nav>

        {settings?.deliveryZoneNote != null && (
          <p className="link-hub__note">🚚 Bandejas con {settings.deliveryZoneNote}</p>
        )}
      </div>
    </header>
  );
}
