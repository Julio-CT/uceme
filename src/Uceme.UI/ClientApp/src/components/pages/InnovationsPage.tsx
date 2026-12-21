/* eslint-disable react/require-default-props */
import * as React from 'react';

import { Link, useParams } from 'react-router-dom';
import parse from 'html-react-parser';
import SettingsContext from '../../SettingsContext';
import TechniqueResponse from '../../library/TechniqueResponse';
import BookingContext from '../BookingContext';

export default function InnovationsPage(): React.ReactElement {
  const { tec } = useParams();
  const settings = React.useContext(SettingsContext);
  const openBooking = React.useContext(BookingContext);
  const [technique, setTechnique] = React.useState<TechniqueResponse>();
  const [techniques, setTechniques] = React.useState<TechniqueResponse[]>([]);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    const techniqueId = tec ?? '3';
    fetch(
      `${
        settings.baseHref
      }api/technique/gettechnique?techinqueId=${encodeURIComponent(
        techniqueId
      )}`
    )
      .then((response) => (response.ok ? response.json() : undefined))
      .then((data: TechniqueResponse | undefined) => {
        if (data?.idTecnica) setTechnique(data);
      })
      .catch(() => undefined);
  }, [settings.baseHref, tec]);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    fetch(`${settings.baseHref}api/technique/gettechniques`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: TechniqueResponse[]) =>
        setTechniques(Array.isArray(data) ? data : [])
      )
      .catch(() => setTechniques([]));
  }, [settings.baseHref]);

  const image = technique?.foto
    ? `${process.env.PUBLIC_URL}/uploads/${technique.foto
        .replace('~/', '')
        .replace('/fotos', '')
        .split('/')
        .pop()}`
    : '/uploads/tiroidectomia-sin-cicatriz.webp';

  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-3xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Tecnología con una finalidad humana
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Innovaciones Técnicas
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Aplicamos técnicas mínimamente invasivas y tecnología de precisión
            para mejorar la experiencia quirúrgica y la recuperación.
          </p>
        </div>
      </section>
      {techniques.length > 1 && (
        <section className="max-w-6xl mx-auto px-page-margin pb-section">
          <h2 className="font-headline text-headline-md mb-gutter-lg">
            Otras técnicas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {techniques
              .filter((item) => item.idTecnica !== technique?.idTecnica)
              .map((item) => (
                <Link
                  key={item.idTecnica}
                  to={`/tecnica/${item.idTecnica}`}
                  className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg hover:border-light-primary"
                >
                  <span className="font-label text-label-sm text-light-primary uppercase">
                    {item.nombre}
                  </span>
                  <h3 className="font-headline text-title-lg text-light-secondary">
                    {item.titulo}
                  </h3>
                </Link>
              ))}
          </div>
        </section>
      )}
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <article className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 rounded-lg overflow-hidden">
            <img
              src={image}
              alt={technique?.nombre ?? 'Innovación quirúrgica UCEME'}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-light-primary uppercase">
              {technique?.nombre ?? 'Cirugía Tiroides y Paratiroides'}
            </span>
            <h2 className="font-headline text-headline-md text-light-secondary">
              {technique?.titulo ?? 'Tiroidectomía sin cicatriz visible'}
            </h2>
            {technique?.texto ? (
              <div className="font-body text-body-lg text-light-on-surface-variant">
                {parse(technique.texto)}
              </div>
            ) : (
              <p className="font-body text-body-lg text-light-on-surface-variant">
                La técnica extracervical permite abordar la glándula tiroides
                sin dejar una cicatriz visible en el cuello.
              </p>
            )}
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => openBooking()}
                className="uceme-button-primary"
              >
                <span className="material-symbols-outlined text-title-md">
                  calendar_today
                </span>
                Consulta una valoración
              </button>
              <Link
                to="/especialidades/paratiroidea"
                className="uceme-button-secondary"
              >
                Ver especialidad
              </Link>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
