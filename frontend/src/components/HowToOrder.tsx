interface HowToOrderProps {
  minAdvanceDays: number;
}

export function HowToOrder({ minAdvanceDays }: HowToOrderProps) {
  const steps = [
    {
      title: 'Resuelve tus dudas',
      text: 'Escríbenos por WhatsApp y te ayudamos a elegir la bandeja o cajita ideal.',
    },
    {
      title: `Agenda con ${minAdvanceDays} días de antelación`,
      text: 'Reserva tu fecha con anticipación, sujeto a confirmación de disponibilidad.',
    },
    {
      title: 'Indica alergias',
      text: 'Cuéntanos si quien recibe tiene alguna alergia alimentaria para cuidar cada detalle.',
    },
  ];

  return (
    <section className="section how-to-order" id="como-ordenar" aria-labelledby="how-to-order-title">
      <h2 id="how-to-order-title" className="section__title">
        ¿Cómo ordenar?
      </h2>
      <ol className="steps">
        {steps.map((step, index) => (
          <li key={step.title} className="steps__item">
            <span className="steps__number" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3 className="steps__title">{step.title}</h3>
              <p className="steps__text">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
