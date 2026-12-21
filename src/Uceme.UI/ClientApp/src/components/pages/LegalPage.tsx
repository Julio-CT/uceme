import * as React from 'react';
import { Link } from 'react-router-dom';

export default function LegalPage(): React.ReactElement {
  return (
    <section className="max-w-4xl mx-auto px-page-margin pt-section pb-gutter-xl">
      <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
        <span className="font-label text-label-sm text-light-secondary uppercase">
          Información legal
        </span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg">
          Protección de datos
        </h1>
        <div className="font-body text-body-lg text-light-on-surface-variant flex flex-col gap-gutter-md">
          <p>
            Los datos de carácter personal facilitados a UCEME serán tratados
            para gestionar las consultas y servicios solicitados. No se cederán
            a terceros salvo en los casos legalmente permitidos.
          </p>
          <p>
            El suministro de datos solicitados a través de los formularios es
            necesario para prestar el servicio. Puedes ejercer tus derechos de
            acceso, rectificación, cancelación y oposición contactando con UCEME
            en{' '}
            <a
              href="mailto:admin@uceme.es"
              className="text-light-primary underline"
            >
              admin@uceme.es
            </a>
            .
          </p>
        </div>
        <Link to="/contacto" className="uceme-button-primary self-start">
          Contactar con UCEME
        </Link>
      </div>
    </section>
  );
}
