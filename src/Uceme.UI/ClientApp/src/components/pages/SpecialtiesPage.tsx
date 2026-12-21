import * as React from 'react';
import { Link } from 'react-router-dom';

const specialties = [
  [
    'Cirugía Tiroidea',
    'cirugia',
    'medical_services',
    'Patología Cervical',
    'Bocio multinodular, cáncer de tiroides e hipertiroidismo.',
  ],
  [
    'Cirugía Paratiroidea',
    'paratiroidea',
    'biotech',
    'Alta Precisión',
    'Tratamiento resolutivo del hiperparatiroidismo primario.',
  ],
  [
    'Obesidad Mórbida',
    'obesidad',
    'monitor_weight',
    'Cirugía Metabólica',
    'Abordaje quirúrgico y seguimiento integral de la obesidad.',
  ],
  [
    'Cirugía Suprarrenal',
    'suprarrenales',
    'healing',
    'Endocrinología',
    'Diagnóstico y tratamiento quirúrgico de patologías suprarrenales.',
  ],
  [
    'Cirugía de la Diabetes',
    'tiroidectomia',
    'bloodtype',
    'Cirugía Metabólica',
    'Opciones quirúrgicas dentro de un programa endocrino especializado.',
  ],
] as const;

export default function SpecialtiesPage(): React.ReactElement {
  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Unidad de Cirugía Endocrinometabólica Especializada
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Especialidades
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            La última tecnología unida a un excelente trato personal. Selecciona
            un área quirúrgica para conocer nuestros procedimientos.
          </p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {specialties.map(([title, slug, icon, label, description]) => (
            <Link
              key={title}
              to={`/especialidades/${slug}`}
              className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg hover:border-light-primary hover:bg-light-surface-container-low"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="w-12 h-12 rounded-md bg-light-surface-container-low text-light-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-md">
                    {icon}
                  </span>
                </div>
                <span className="font-label text-label-sm text-light-primary uppercase">
                  {label}
                </span>
                <h2 className="font-headline text-title-lg text-light-secondary">
                  {title}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {description}
                </p>
              </div>
              <div className="flex items-center gap-gutter-xs text-light-primary font-label text-label-lg">
                Ver detalle{' '}
                <span className="material-symbols-outlined text-title-md">
                  arrow_forward
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
