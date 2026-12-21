/* eslint-disable react/require-default-props */
import * as React from 'react';

import { Link, useParams } from 'react-router-dom';
import parse from 'html-react-parser';
import SettingsContext from '../../SettingsContext';
import BlogPostResponse from '../../library/BlogPostResponse';
import BookingContext from '../BookingContext';

export default function BlogDetailPage(): React.ReactElement {
  const { slug } = useParams();
  const settings = React.useContext(SettingsContext);
  const openBooking = React.useContext(BookingContext);
  const [apiPost, setApiPost] = React.useState<BlogPostResponse>();
  const diabetes =
    slug === 'diabetes-y-navidad' ||
    apiPost?.titulo?.toLowerCase().includes('diabetes');

  React.useEffect(() => {
    if (!slug || settings.baseHref === 'cargando...') return;
    fetch(
      `${settings.baseHref}api/blog/getpost?slug=${encodeURIComponent(slug)}`
    )
      .then((response) => (response.ok ? response.json() : undefined))
      .then((post: BlogPostResponse | undefined) => {
        if (post?.titulo) setApiPost(post);
      })
      .catch(() => undefined);
  }, [settings.baseHref, slug]);
  let title = 'Información médica especializada';
  if (apiPost?.titulo) title = apiPost.titulo;
  else if (diabetes) {
    title =
      'Diabetes y Navidad: recomendaciones para disfrutar las fiestas con seguridad';
  }

  let image = '/uploads/img18.webp';
  if (apiPost?.foto) {
    image = `${process.env.PUBLIC_URL}/uploads/${apiPost.foto.slice(
      apiPost.foto.lastIndexOf('/') + 1
    )}`;
  } else if (diabetes) {
    image = '/uploads/Blog4135.jpeg.webp';
  }

  let articleBody: React.ReactNode = (
    <>
      <p className="font-body text-body-lg">
        Este contenido forma parte de la información divulgativa del equipo
        médico de UCEME. Ante síntomas o dudas concretas, una valoración
        individual permite adaptar las recomendaciones a tu caso.
      </p>
      <section>
        <h2 className="font-headline text-headline-md">
          Una atención basada en evidencias
        </h2>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Nuestros especialistas combinan diagnóstico endocrino, cirugía de
          precisión y seguimiento clínico para ofrecer una respuesta coordinada.
        </p>
      </section>
    </>
  );
  if (apiPost?.texto) {
    articleBody = (
      <div className="font-body text-body-lg">{parse(apiPost.texto)}</div>
    );
  } else if (diabetes) {
    articleBody = (
      <>
        <p className="font-body text-body-lg">
          Las celebraciones navideñas suelen venir acompañadas de comidas más
          abundantes, horarios irregulares y mayor presencia de hidratos de
          carbono. Con una planificación sencilla, las personas con diabetes
          pueden disfrutar manteniendo un buen control glucémico.
        </p>
        <section>
          <h2 className="font-headline text-headline-md">
            1. Prioriza el orden de los alimentos
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Comenzar con ensaladas, verduras o proteínas ayuda a moderar el pico
            de glucosa posprandial antes de pasar a los platos principales.
          </p>
        </section>
        <section>
          <h2 className="font-headline text-headline-md">
            2. Mantén tus controles y pasea tras las comidas
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Realizar mediciones con mayor frecuencia permite anticipar ajustes
            pautados por tu endocrinólogo. Una caminata suave favorece la
            captación muscular de glucosa.
          </p>
        </section>
        <section>
          <h2 className="font-headline text-headline-md">
            3. Cuida la hidratación y el descanso
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Alterna bebidas festivas con agua o infusiones sin azúcar y evita
            saltarte comidas previas para compensar una cena especial.
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto px-page-margin pt-gutter-xl pb-gutter-md">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 font-label text-label-lg text-light-secondary"
        >
          <span className="material-symbols-outlined text-title-md">
            arrow_back
          </span>
          Todos los artículos
        </Link>
      </div>
      <article className="max-w-4xl mx-auto px-page-margin pb-section">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-xl">
          <header className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-light-primary uppercase">
              {diabetes ? 'Endocrinología y Nutrición' : 'Divulgación Médica'}
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg">
              {title}
            </h1>
            <div className="font-body text-body-md text-light-on-surface-variant">
              {diabetes
                ? '01 de diciembre de 2026 · 4 min de lectura'
                : 'Información actualizada por el equipo de UCEME'}
            </div>
          </header>
          <img
            src={image}
            alt="Artículo médico de UCEME"
            className="w-full aspect-video object-cover rounded-lg"
          />
          <div className="flex flex-col gap-gutter-lg max-w-prose">
            {articleBody}
          </div>
          <button
            type="button"
            onClick={() => openBooking()}
            className="uceme-button-primary self-start"
          >
            <span className="material-symbols-outlined text-title-md">
              calendar_today
            </span>
            Solicitar valoración
          </button>
        </div>
      </article>
    </>
  );
}
