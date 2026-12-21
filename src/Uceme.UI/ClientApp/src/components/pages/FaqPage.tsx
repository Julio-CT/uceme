import * as React from 'react';

const faqs = [
  [
    '¿Necesito derivación médica?',
    'Puedes solicitar una consulta directamente. Si vienes derivado por otro especialista, aporta informes y pruebas disponibles.',
  ],
  [
    '¿Qué pruebas debo llevar?',
    'Trae resultados de ecografía, analíticas, TAC o PET cuando estén indicadas, además de informes previos.',
  ],
  [
    '¿Se realizan teleconsultas?',
    'Sí, para seguimientos y consultas iniciales seleccionadas. El equipo te indicará si necesitas una visita presencial.',
  ],
  [
    '¿Cuál es el tiempo de recuperación?',
    'Depende del procedimiento y de tu situación clínica. El cirujano explicará el plan individual antes de la intervención.',
  ],
] as const;

export default function FaqPage(): React.ReactElement {
  const [open, setOpen] = React.useState<number>(0);
  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Información para pacientes
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Preguntas frecuentes
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Respuestas claras para ayudarte a preparar tu visita y conocer el
            proceso.
          </p>
        </div>
      </section>
      <section className="max-w-4xl mx-auto px-page-margin pb-section flex flex-col gap-gutter-sm">
        {faqs.map(([question, answer], index) => (
          <article
            key={question}
            className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest"
          >
            <button
              type="button"
              onClick={() => setOpen(open === index ? -1 : index)}
              className="flex w-full cursor-pointer appearance-none items-center justify-between border-0 bg-transparent px-gutter-lg py-gutter-md text-left font-headline text-title-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
            >
              <span>{question}</span>
              <span className="material-symbols-outlined">
                {open === index ? 'remove' : 'add'}
              </span>
            </button>
            {open === index && (
              <p className="px-gutter-lg pb-gutter-lg font-body text-body-lg text-light-on-surface-variant">
                {answer}
              </p>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
