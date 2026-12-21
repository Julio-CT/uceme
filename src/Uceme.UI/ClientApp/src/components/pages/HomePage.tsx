/* eslint-disable react/require-default-props */
import * as React from 'react';
import { Link } from 'react-router-dom';
import SettingsContext from '../../SettingsContext';
import BlogPostResponse from '../../library/BlogPostResponse';
import BookingContext from '../BookingContext';

type Doctor = {
  idUsuario: number;
  nombre?: string;
  apellidos?: string;
  foto?: string;
};

const doctorPresentations = [
  {
    match: 'iñaki',
    name: 'Dr. Iñaki Amunategui',
    category: 'Cirugía Endocrina',
    description: 'Cirugía de tiroides y paratiroides de alta precisión.',
    specialty: 'Cirugía',
  },
  {
    match: 'enrique',
    name: 'Dr. Enrique Mercader',
    category: 'Cirugía Endocrina',
    description: 'Abordajes mínimamente invasivos y extracervicales.',
    specialty: 'Cirugía',
  },
  {
    match: 'alberto',
    name: 'Dr. Alberto Sánchez',
    category: 'Endocrinología',
    description: 'Diagnóstico hormonal, tiroides y control metabólico.',
    specialty: 'Endocrinología',
  },
  {
    match: 'blanca',
    name: 'Blanca Goded',
    category: 'Nutrición Clínica',
    description: 'Acompañamiento nutricional antes y después de tu visita.',
    specialty: 'Nutricionista',
  },
] as const;

const featuredSpecialties = [
  {
    title: 'Cirugía Tiroidea',
    slug: '/especialidades/cirugia',
    icon: 'medical_services',
    description:
      'Cuidamos tu voz con neuromonitorización continua y cicatrices mínimas en bocio, nódulos e hipertiroidismo.',
  },
  {
    title: 'Cirugía Paratiroidea',
    slug: '/especialidades/paratiroidea',
    icon: 'biotech',
    description:
      'Más de 80 intervenciones al año con técnicas mínimamente invasivas y recuperación rápida en 24 horas.',
  },
  {
    title: 'Tiroidectomía sin Cicatriz',
    slug: '/innovaciones-tecnicas',
    icon: 'healing',
    description:
      'Pioneros en España en abordaje extracervical para preservar la estética del cuello con total seguridad.',
  },
] as const;

const careCommitments = [
  {
    icon: 'forum',
    title: 'Explicaciones claras, sin prisas',
    description:
      'Dedicamos el tiempo necesario a resolver cada pregunta tuya y de tu familia.',
  },
  {
    icon: 'diversity_1',
    title: 'Acompañamiento continuo',
    description:
      'Cirujanos, endocrinólogos y nutricionistas coordinados antes y después del alta.',
  },
  {
    icon: 'video_call',
    title: 'Presencial o teleconsulta',
    description:
      'Atención en el Hospital Beata María Ana o por videollamada si vienes de fuera de Madrid.',
  },
] as const;

const careSteps = [
  {
    icon: 'event_available',
    label: '1. Primera valoración',
    timing: 'Consulta presencial o teleconsulta · 30 min',
    title: 'Escuchamos tu caso y revisamos tus pruebas iniciales',
    description:
      'En la primera visita valoramos tu historial, síntomas y analíticas previas para definir juntos el camino más seguro.',
    checks: [
      'Revisión conjunta de ecografías y analíticas',
      'Explicación clara de alternativas terapéuticas',
      'Disponible también para segunda opinión',
    ],
  },
  {
    icon: 'biotech',
    label: '2. Diagnóstico preciso',
    timing: 'Estudio coordinado · 48–72 horas',
    title: 'Localización exacta y planificación personalizada',
    description:
      'Completamos el estudio con ecografía de alta resolución o gammagrafía sin listas de espera y diseñamos el abordaje más conservador.',
    checks: [
      'Coordinación directa sin listas de espera',
      'Valoración preanestésica en el mismo hospital',
      'Elección de técnica cervical o extracervical',
    ],
  },
  {
    icon: 'precision_manufacturing',
    label: '3. Intervención segura',
    timing: 'Hospital Beata María Ana · Ingreso 24 h',
    title: 'Cirugía de alta precisión protegiendo tu voz',
    description:
      'Intervenimos con técnicas mínimamente invasivas, neuromonitorización continua del nervio laríngeo e incisiones discretas.',
    checks: [
      'Protección activa de cuerdas vocales',
      'Incisiones mínimas con cuidado estético',
      'Alta habitual al día siguiente de la cirugía',
    ],
  },
  {
    icon: 'favorite',
    label: '4. Recuperación y alta',
    timing: 'Seguimiento integral · A los 7 días',
    title: 'Revisión cercana y ajuste endocrinológico',
    description:
      'Revisamos tu cicatriz en consulta y nuestros endocrinólogos y nutricionistas ajustan tu tratamiento para tu bienestar diario.',
    checks: [
      'Retirada de apósitos y control de cicatriz',
      'Ajuste hormonal y metabólico personalizado',
      'Contacto directo con el equipo ante cualquier duda',
    ],
  },
] as const;

function isDoctor(value: unknown): value is Doctor {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.idUsuario === 'number' &&
    (record.nombre === undefined || typeof record.nombre === 'string') &&
    (record.apellidos === undefined || typeof record.apellidos === 'string') &&
    (record.foto === undefined || typeof record.foto === 'string')
  );
}

function doctorName(doctor: Doctor): string {
  return `${doctor.nombre ?? ''} ${doctor.apellidos ?? ''}`.trim();
}

function doctorImage(doctor: Doctor): string | undefined {
  const filename = doctor.foto?.replace('~/', '').split('/').pop();
  return filename ? `${process.env.PUBLIC_URL}/uploads/${filename}` : undefined;
}

export default function HomePage(): React.ReactElement {
  const settings = React.useContext(SettingsContext);
  const openBooking = React.useContext(BookingContext);
  const [latestPosts, setLatestPosts] = React.useState<BlogPostResponse[]>([]);
  const [heroPhoto, setHeroPhoto] = React.useState<string>();
  const [doctors, setDoctors] = React.useState<Doctor[]>([]);
  const [doctorLoadError, setDoctorLoadError] = React.useState(false);
  const [activeCareStep, setActiveCareStep] = React.useState(0);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    fetch(`${settings.baseHref}api/blog/getblogsubset?amount=3`)
      .then((response) => (response.ok ? response.json() : []))
      .then((posts: BlogPostResponse[]) =>
        setLatestPosts(Array.isArray(posts) ? posts : [])
      )
      .catch(() => setLatestPosts([]));
  }, [settings.baseHref]);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    fetch(`${settings.baseHref}api/home/getmedicominvista`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Doctor request failed with status ${response.status}`
          );
        }
        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data) || !data.every(isDoctor)) {
          throw new Error('Doctor request returned invalid data.');
        }
        setDoctors(data);
        setDoctorLoadError(false);
      })
      .catch(() => {
        setDoctors([]);
        setDoctorLoadError(true);
      });
  }, [settings.baseHref]);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    fetch(`${settings.baseHref}api/home/mostrarfotos`)
      .then((response) => (response.ok ? response.json() : []))
      .then(
        (
          photos: Array<{
            nombre?: string;
            destacada?: boolean;
            posicion?: number;
          }>
        ) => {
          const featured = Array.isArray(photos)
            ? ([...photos]
                .filter((photo) => photo.destacada)
                .sort(
                  (left, right) => (left.posicion ?? 0) - (right.posicion ?? 0)
                )[0] ?? photos[0])
            : undefined;
          const filename = featured?.nombre?.replace('~/', '').split('/').pop();
          if (filename)
            setHeroPhoto(`${process.env.PUBLIC_URL}/uploads/${filename}`);
        }
      )
      .catch(() => setHeroPhoto(undefined));
  }, [settings.baseHref]);

  const imageFor = (post: BlogPostResponse): string => {
    const filename = post.foto?.slice(post.foto.lastIndexOf('/') + 1);
    return filename
      ? `${process.env.PUBLIC_URL}/uploads/${filename}`
      : '/uploads/img18.webp';
  };
  const contactEmail =
    settings.contactEmail === 'cargando...' ? '' : settings.contactEmail;
  const contactAddress =
    settings.address === 'cargando...' ? '' : settings.address;
  const contactTelephone =
    settings.telephone === 'cargando...' ? '' : settings.telephone;
  const visibleDoctors = doctors.slice(0, 4);

  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-gutter-xl pb-section">
        <div className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-xl lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-1.5 border border-light-outline-variant dark:border-dark-outline-variant">
              <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                favorite
              </span>
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                Hospital Beata María Ana · Madrid
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Cuidamos de ti con cercanía, rigor médico y serenidad
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Sabemos que enfrentarse a un diagnóstico endocrino o a una cirugía
              genera dudas. Nuestro equipo de cirujanos, endocrinólogos y
              nutricionistas te escucha sin prisas y te acompaña en cada paso.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => openBooking()}
                className="uceme-button-primary"
              >
                <span className="material-symbols-outlined text-title-md">
                  calendar_today
                </span>
                Pedir primera consulta
              </button>
              <Link to="/nuestro-equipo" className="uceme-button-secondary">
                Conoce a tu equipo
              </Link>
            </div>
            <div className="pt-gutter-sm flex flex-col sm:flex-row sm:items-center gap-gutter-sm sm:gap-gutter-md">
              <div
                aria-label="Equipo médico de UCEME"
                className="flex -space-x-2.5 shrink-0"
              >
                {doctors.slice(0, 5).map((doctor) => {
                  const image = doctorImage(doctor);
                  return image ? (
                    <img
                      key={doctor.idUsuario}
                      src={image}
                      alt={doctorName(doctor)}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-light-surface-container-low dark:ring-dark-surface-container-low"
                    />
                  ) : null;
                })}
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  7 especialistas a tu lado
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Presencial en Madrid y teleconsulta
                </span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest shadow-sm">
              <img
                src={heroPhoto ?? '/uploads/cita-medica-uceme.webp'}
                alt="Especialista de UCEME escuchando con cercanía a una paciente en consulta"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-primary uppercase">
              Las personas que cuidan de ti
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Un equipo cercano que trabaja unido en tu caso
            </h2>
          </div>
          <Link to="/nuestro-equipo" className="uceme-button-text">
            Ver los 7 especialistas{' '}
            <span className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
        </div>
        {doctorLoadError && (
          <p role="alert" className="font-body text-body-md text-light-error">
            No se ha podido cargar el equipo médico. Inténtalo de nuevo más
            tarde.
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {visibleDoctors.map((doctor) => {
            const name = doctorName(doctor);
            const image = doctorImage(doctor);
            const presentation = doctorPresentations.find((profile) =>
              name.toLocaleLowerCase('es').includes(profile.match)
            );
            const displayName = presentation?.name ?? name;
            return (
              <article
                key={doctor.idUsuario}
                className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col items-center justify-between text-center gap-gutter-md"
              >
                <div className="flex flex-col items-center gap-gutter-sm">
                  {image ? (
                    <img
                      src={image}
                      alt={displayName}
                      className="w-24 h-24 rounded-full object-cover ring-4 ring-light-surface-container-low dark:ring-dark-surface-container-low"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label={displayName}
                      className="w-24 h-24 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary flex items-center justify-center ring-4 ring-light-surface-container-low dark:ring-dark-surface-container-low"
                    >
                      <span className="material-symbols-outlined text-headline-md">
                        person
                      </span>
                    </div>
                  )}
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
                      {presentation?.category ?? 'Equipo UCEME'}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-secondary dark:text-dark-secondary">
                      {displayName}
                    </h3>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {presentation?.description ??
                      'Especialista de la Unidad de Cirugía Endocrinometabólica Especializada.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openBooking({
                      specialty: presentation?.specialty,
                      doctor: name,
                    })
                  }
                  className="uceme-button-text gap-1.5"
                >
                  <span className="material-symbols-outlined text-title-md">
                    calendar_today
                  </span>
                  Pedir cita
                </button>
              </article>
            );
          })}
        </div>
      </section>
      <section
        aria-labelledby="heading-especialidades-home"
        className="max-w-6xl mx-auto px-page-margin pb-section"
      >
        <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-2xl">
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
              En qué podemos ayudarte
            </span>
            <h2
              id="heading-especialidades-home"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Especialidades pensadas para darte tranquilidad
            </h2>
          </div>
          <Link to="/especialidades" className="uceme-button-text">
            Todas las especialidades
            <span className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {featuredSpecialties.map((specialty) => (
            <Link
              key={specialty.slug}
              to={specialty.slug}
              className="h-full rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-xl flex flex-col justify-between gap-gutter-md transition-all duration-state-change hover:bg-light-surface-container-lowest dark:hover:bg-dark-surface-container-lowest border border-transparent hover:border-light-primary dark:hover:border-dark-primary no-underline"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-lg">
                    {specialty.icon}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-secondary dark:text-dark-secondary">
                  {specialty.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {specialty.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary dark:text-dark-primary">
                Saber más
                <span className="material-symbols-outlined text-title-md">
                  arrow_forward
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section
        aria-label="Nuestro compromiso contigo"
        className="max-w-6xl mx-auto px-page-margin pb-section"
      >
        <div className="rounded-2xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container p-gutter-xl lg:p-10 grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {careCommitments.map((commitment) => (
            <div
              key={commitment.title}
              className="flex items-start gap-gutter-md"
            >
              <span className="material-symbols-outlined text-headline-md shrink-0">
                {commitment.icon}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-on-primary-container dark:text-dark-on-primary-container">
                  {commitment.title}
                </h3>
                <p className="font-body text-body-md text-light-on-primary-container dark:text-dark-on-primary-container">
                  {commitment.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section
        aria-labelledby="heading-proceso-home"
        className="max-w-6xl mx-auto px-page-margin pb-section"
      >
        <div className="flex flex-wrap items-end justify-between gap-gutter-sm mb-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
              Paso a paso
            </span>
            <h2
              id="heading-proceso-home"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Cómo te acompañamos en cada etapa
            </h2>
          </div>
          <Link to="/faq" className="uceme-button-text">
            Preguntas frecuentes
            <span className="material-symbols-outlined text-title-md">
              arrow_forward
            </span>
          </Link>
        </div>
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div
            role="tablist"
            aria-label="Etapas del proceso asistencial"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm"
          >
            {careSteps.map((step, index) => {
              const active = activeCareStep === index;
              return (
                <button
                  key={step.label}
                  type="button"
                  role="tab"
                  id={`care-tab-${index + 1}`}
                  aria-selected={active}
                  aria-controls={`care-panel-${index + 1}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveCareStep(index)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'ArrowRight' ||
                      event.key === 'ArrowLeft'
                    ) {
                      event.preventDefault();
                      const offset = event.key === 'ArrowRight' ? 1 : -1;
                      const nextIndex =
                        (index + offset + careSteps.length) % careSteps.length;
                      setActiveCareStep(nextIndex);
                      document
                        .getElementById(`care-tab-${nextIndex + 1}`)
                        ?.focus();
                    }
                  }}
                  className={`rounded-xl px-4 py-3 text-left flex items-center gap-gutter-sm transition-colors ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-md shrink-0 ${
                      active ? '' : 'text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {step.icon}
                  </span>
                  <span className="font-label text-label-lg">{step.label}</span>
                </button>
              );
            })}
          </div>
          {careSteps.map((step, index) => (
            <div
              key={step.label}
              id={`care-panel-${index + 1}`}
              role="tabpanel"
              aria-labelledby={`care-tab-${index + 1}`}
              hidden={activeCareStep !== index}
              className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center"
            >
              <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                  {step.timing}
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                  {step.title}
                </h3>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {step.description}
                </p>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-gutter-md">
                {step.checks.map((check) => (
                  <div key={check} className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                      check_circle
                    </span>
                    <span className="font-body text-body-md">{check}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
      {latestPosts.length > 0 && (
        <section className="max-w-6xl mx-auto px-page-margin pb-section">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
            <div>
              <span className="font-label text-label-sm text-light-primary uppercase">
                Actualidad, agenda y noticias
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Blog
              </h2>
            </div>
            <Link to="/blog" className="uceme-button-text">
              Ver todos los artículos
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {latestPosts.map((post) => (
              <Link
                key={post.idBlog}
                to={`/blog/${post.slug}`}
                className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary no-underline"
              >
                <img
                  src={imageFor(post)}
                  alt={post.titulo}
                  className="w-full aspect-video object-cover rounded-md"
                />
                <h3 className="font-headline text-title-lg text-light-secondary dark:text-dark-secondary">
                  {post.titulo}
                </h3>
                {post.metaDescription && (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {post.metaDescription}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section
        aria-labelledby="heading-contacto-cita"
        className="max-w-6xl mx-auto px-page-margin pb-section"
      >
        <article className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg border-t-0 border-r-0 border-b border-l-0 border-solid border-light-outline-variant dark:border-dark-outline-variant pb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-xl">
              <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                Atención presencial y teleconsulta
              </span>
              <h2
                id="heading-contacto-cita"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                Estamos a tu disposición para cualquier duda o consulta
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Contacta por teléfono, por correo electrónico o en persona en
                nuestras instalaciones de Madrid.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openBooking()}
              className="uceme-button-primary uceme-button-compact shrink-0"
            >
              <span className="material-symbols-outlined text-title-md">
                calendar_today
              </span>
              Reserva cita
            </button>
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
                    className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary hover:underline no-underline"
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
                    href={`tel:${contactTelephone.replace(/[^\d+]/g, '')}`}
                    className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary hover:underline no-underline"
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
