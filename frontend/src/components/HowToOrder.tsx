interface HowToOrderProps {
  minAdvanceDays: number;
}

export function HowToOrder({ minAdvanceDays }: HowToOrderProps) {
  const steps = [
    {
      title: 'Resuelve cualquier duda sobre tu pedido',
      text: 'No dejes nada a la imaginación, escríbenos y resuelve cualquier duda antes de agendar.',
    },
    {
      title: 'Agenda tu pedido',
      text: `Para confirmar tu pedido debes depositar o transferir el monto total al menos ${minAdvanceDays} días antes (previa confirmación de disponibilidad).`,
    },
    {
      title: 'Importante: alergias alimentarias',
      text: 'Indícanos siempre si la persona que recibe es alérgica a algún alimento para cuidar cada detalle.',
    },
  ];

  return (
    <section className="section how-to-order" id="como-ordenar" aria-labelledby="how-to-order-title">
      <h2 id="how-to-order-title" className="section__title section__title--center">
        ¿Cómo ordenar tu bandeja?
      </h2>
      <ol className="timeline">
        {steps.map((step, index) => (
          <li key={step.title} className="timeline__item">
            <span className="timeline__number" aria-hidden="true">
              {index + 1}
            </span>
            <div className="timeline__body">
              <h3 className="timeline__title">{step.title}</h3>
              <p className="timeline__text">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="how-to-order__cta">
        <a href="#catalogo" className="btn btn--outline">
          ¡Comprar ahora!
        </a>
      </div>
    </section>
  );
}
