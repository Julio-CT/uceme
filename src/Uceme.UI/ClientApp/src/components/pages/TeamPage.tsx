/* eslint-disable react/require-default-props */
import * as React from 'react';
import SettingsContext from '../../SettingsContext';
import BookingContext from '../BookingContext';

type Doctor = {
  idUsuario: number;
  nombre?: string;
  apellidos?: string;
  foto?: string;
  linkedin?: string;
};

const team = [
  [
    'amunategui.webp',
    'Dr. Iñaki Amunategui',
    'Cirugía Endocrina',
    'Cirugía general y del aparato digestivo. Especialidad en cirugía endocrina.',
    'Cirugía',
  ],
  [
    'mercader.webp',
    'Dr. Enrique Mercader',
    'Cirugía Endocrina',
    'Cirugía general y del aparato digestivo. Especialidad en cirugía endocrina.',
    'Cirugía',
  ],
  [
    'alberto.webp',
    'Dr. Alberto Sánchez',
    'Endocrinología y Nutrición',
    'Especialista en endocrinología, diabetes y nutrición clínica.',
    'Endocrinología',
  ],
  [
    'bettina.webp',
    'Dra. Bettina Weber',
    'Endocrinología',
    'Especialista en patologías endocrinas y seguimiento metabólico.',
    'Endocrinología',
  ],
  [
    'blanca.webp',
    'Blanca Goded',
    'Nutrición',
    'Especialista en nutrición clínica y apoyo a pacientes con diabetes.',
    'Nutrición',
  ],
  [
    'loredana.webp',
    'Dra. Loredana Gil',
    'Endocrinología',
    'Especialista en enfermedades hormonales y metabólicas.',
    'Endocrinología',
  ],
] as const;

export default function TeamPage(): React.ReactElement {
  const settings = React.useContext(SettingsContext);
  const openBooking = React.useContext(BookingContext);
  const [doctors, setDoctors] = React.useState<Doctor[]>([]);

  React.useEffect(() => {
    if (settings.baseHref === 'cargando...') return;
    fetch(`${settings.baseHref}api/home/getmedicominvista`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Doctor[]) => setDoctors(Array.isArray(data) ? data : []))
      .catch(() => setDoctors([]));
  }, [settings.baseHref]);

  const doctorImage = (doctor: Doctor): string => {
    const filename = doctor.foto?.replace('~/', '').split('/').pop();
    return filename
      ? `${process.env.PUBLIC_URL}/uploads/${filename}`
      : '/uploads/amunategui.webp';
  };
  const doctorName = (doctor: Doctor): string =>
    `${doctor.nombre ?? ''} ${doctor.apellidos ?? ''}`.trim();

  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Unidad de Cirugía Endocrinometabólica Especializada
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Nuestro Equipo Médico
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Un equipo multidisciplinar de cirujanos endocrinos, endocrinólogos y
            especialistas en nutrición dedicados a una atención precisa y
            personalizada.
          </p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {(doctors.length > 0
            ? doctors.map(
                (doctor) =>
                  [
                    doctorImage(doctor),
                    doctorName(doctor),
                    'Equipo médico UCEME',
                    'Especialista de la Unidad de Cirugía Endocrinometabólica Especializada.',
                    'Cirugía',
                  ] as const
              )
            : team
          ).map(([image, name, role, description, specialty]) => (
            <article
              key={name}
              className="h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-gutter-lg"
            >
              <div className="w-28 h-28 rounded-full overflow-hidden bg-light-surface-container-low ring-2 ring-light-outline-variant shrink-0">
                <img
                  src={
                    image.startsWith('/uploads/') || image.startsWith('http')
                      ? image
                      : `/uploads/${image}`
                  }
                  alt={name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 flex flex-col justify-between gap-gutter-md h-full">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm text-light-primary uppercase">
                    {role}
                  </span>
                  <h2 className="font-headline text-title-lg text-light-secondary">
                    {name}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openBooking({ specialty, doctor: name })}
                  className="uceme-button-text sm:justify-start"
                >
                  <span className="material-symbols-outlined text-title-md">
                    calendar_today
                  </span>
                  Pedir cita con el especialista
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
