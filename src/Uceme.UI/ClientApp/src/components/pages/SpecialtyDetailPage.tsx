/* eslint-disable react/require-default-props */
import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import SettingsContext from '../../SettingsContext';
import specialtyImage1 from '../../resources/images/especialidad1.webp';
import specialtyImage2 from '../../resources/images/especialidad2.webp';
import specialtyImage3 from '../../resources/images/especialidad3.webp';
import specialtyImage4 from '../../resources/images/especialidad4.webp';
import specialtyImage5 from '../../resources/images/especialidad5.webp';
import BookingContext from '../BookingContext';

type SpecialtyDetail = {
  title: string;
  label: string;
  image: string;
  imageAlt?: string;
  text: string;
  additionalText?: string;
  highlight?: { title: string; description: string };
};

const details: Record<string, SpecialtyDetail> = {
  paratiroidea: {
    title: 'Cirugía Paratiroidea',
    label: 'Especialidad Quirúrgica · Alta Precisión',
    image: specialtyImage2,
    imageAlt:
      'Cirujano endocrino realizando una intervención de cirugía paratiroidea con lupas quirúrgicas',
    text: 'El hiperparatiroidismo primario consiste en una secreción aumentada de la paratohormona por parte de las glándulas paratiroides. Su tratamiento es quirúrgico, y consiste en la extirpación de la glándula o las glándulas causantes de dicho exceso de secreción.',
    additionalText:
      'La experiencia del equipo quirúrgico es especialmente importante en esta patología para que la intervención quirúrgica sea resolutiva. En UCEME realizamos más de 80 procedimientos anuales de patología paratiroidea con excelentes resultados en un alto porcentaje de los casos.',
    highlight: {
      title: '+80 procedimientos anuales',
      description:
        'Técnicas mínimamente invasivas con alta tasa de resolución.',
    },
  },
  cirugia: {
    title: 'Cirugía Tiroidea',
    label: 'Patología Cervical',
    image: specialtyImage1,
    text: 'Los procedimientos quirúrgicos sobre el tiroides pueden estar indicados en nódulos tiroideos, bocios, cáncer de tiroides o hipertiroidismo. En UCEME proponemos un abordaje individualizado con resección parcial o total y tratamiento ganglionar según precise cada caso.',
  },
  obesidad: {
    title: 'Obesidad Mórbida',
    label: 'Cirugía Metabólica',
    image: specialtyImage3,
    text: 'La obesidad requiere atención especializada por equipos de endocrinología y nutrición. Cuando está indicada, UCEME ofrece un abordaje multidisciplinar médico-quirúrgico y seguimiento integral.',
  },
  suprarrenales: {
    title: 'Cirugía de Glándulas Suprarrenales',
    label: 'Endocrinología',
    image: specialtyImage4,
    text: 'Las glándulas suprarrenales pueden presentar nódulos con exceso hormonal. Su estudio y tratamiento se realizan con un abordaje multidisciplinar para ajustar el manejo preoperatorio y postoperatorio.',
  },
  tiroidectomia: {
    title: 'Tiroidectomía sin cicatriz',
    label: 'Innovación Quirúrgica',
    image: specialtyImage5,
    text: 'En los últimos años se han desarrollado técnicas que buscan evitar la cicatriz cervical. UCEME ofrece experiencia en abordajes extracervicales, entre ellos el abordaje biaxilo-biareolar.',
  },
};

export default function SpecialtyDetailPage(): React.ReactElement {
  const { slug, esp } = useParams();
  const openBooking = React.useContext(BookingContext);
  const settings = React.useContext(SettingsContext);
  const detail = details[slug ?? esp ?? 'paratiroidea'] ?? details.paratiroidea;
  const contactEmail =
    settings.contactEmail === 'cargando...' ? '' : settings.contactEmail;
  const contactAddress =
    settings.address === 'cargando...' ? '' : settings.address;
  const contactTelephone =
    settings.telephone === 'cargando...' ? '' : settings.telephone;

  return (
    <>
      <div className="max-w-6xl mx-auto px-page-margin pt-gutter-xl pb-gutter-md">
        <Link
          to="/especialidades"
          className="inline-flex items-center gap-2 rounded font-label text-label-lg text-light-secondary dark:text-dark-secondary no-underline transition-colors hover:text-light-primary dark:hover:text-dark-primary"
        >
          <span className="material-symbols-outlined text-title-md">
            arrow_back
          </span>
          Todas las especialidades
        </Link>
      </div>
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6">
            <div className="rounded-lg overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
              <img
                src={detail.image}
                alt={detail.imageAlt ?? detail.title}
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <header className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                {detail.label}
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {detail.title}
              </h1>
            </header>
            <div className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {detail.text}
              </p>
              {detail.additionalText && (
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {detail.additionalText}
                </p>
              )}
            </div>
            {detail.highlight && (
              <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md">
                <div className="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md">
                    verified
                  </span>
                </div>
                <div className="flex flex-col">
                  <strong className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {detail.highlight.title}
                  </strong>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {detail.highlight.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <section
        aria-labelledby="heading-contacto-cita"
        className="max-w-6xl mx-auto px-page-margin pb-section"
      >
        <article className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-xl">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                Atención presencial y teleconsulta
              </span>
              <h2
                id="heading-contacto-cita"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                ¿Necesitas una valoración especializada?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Contacta con nuestra unidad en Madrid o solicita cita
                directamente con nuestro equipo quirúrgico.
              </p>
            </div>
            <footer className="shrink-0">
              <button
                type="button"
                onClick={() => openBooking()}
                className="uceme-button-primary"
              >
                <span className="material-symbols-outlined text-title-md">
                  calendar_today
                </span>
                Reserva cita
              </button>
            </footer>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {contactEmail && (
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md">
                    mail
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                    Correo electrónico
                  </span>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface no-underline hover:text-light-primary dark:hover:text-dark-primary"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>
            )}
            {contactAddress && (
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md">
                    location_on
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                    Dirección
                  </span>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {contactAddress}
                  </p>
                </div>
              </div>
            )}
            {contactTelephone && (
              <div className="flex items-start gap-gutter-md">
                <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md">
                    call
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                    Teléfono
                  </span>
                  <a
                    href={`tel:${contactTelephone}`}
                    className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface no-underline hover:text-light-primary dark:hover:text-dark-primary tabular-nums"
                  >
                    {contactTelephone}
                  </a>
                </div>
              </div>
            )}
          </div>
        </article>
      </section>
    </>
  );
}
