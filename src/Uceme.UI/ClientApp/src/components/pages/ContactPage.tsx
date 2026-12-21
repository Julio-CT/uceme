/* eslint-disable react/require-default-props */
import * as React from 'react';
import SettingsContext from '../../SettingsContext';
import BookingContext from '../BookingContext';

export default function ContactPage(): React.ReactElement {
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const settings = React.useContext(SettingsContext);
  const openBooking = React.useContext(BookingContext);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const message = String(form.get('message') ?? '').trim();

    if (!name || !email || !message) {
      setError('Por favor, completa todos los campos.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Introduce una dirección de correo válida.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSent(false);
    try {
      const response = await fetch(
        `${settings.baseHref}api/contact/contactemail`,
        {
          method: 'POST',
          cache: 'no-cache',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message }),
        }
      );
      if (!response.ok) throw new Error('Contact request failed');
      setSent(true);
      formElement.reset();
    } catch {
      setError(
        'Lo sentimos, el envío ha fallado. Inténtalo de nuevo en unos minutos.'
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <section className="max-w-6xl mx-auto px-page-margin pt-section pb-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-light-secondary uppercase">
            Hospital Beata María Ana · Madrid
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg">
            Contacto
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Estamos a tu disposición para cualquier duda o consulta.
          </p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-page-margin pb-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-headline-md border-b border-light-outline-variant pb-gutter-md">
              Envíanos un mensaje
            </h2>
            {sent && (
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md text-light-primary font-label text-label-lg">
                Gracias. Hemos recibido tu mensaje.
              </div>
            )}
            {error && (
              <div className="rounded-lg bg-light-error-container text-light-on-error-container p-gutter-md font-label text-label-lg">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary uppercase">
                Nombre y apellidos
              </span>
              <input
                id="contact-name"
                name="name"
                aria-label="Nombre y apellidos"
                required
                className="rounded-lg border border-light-outline-variant px-4 py-3 font-body text-body-md text-light-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary uppercase">
                Correo electrónico
              </span>
              <input
                id="contact-email"
                name="email"
                aria-label="Correo electrónico"
                required
                type="email"
                className="rounded-lg border border-light-outline-variant px-4 py-3 font-body text-body-md text-light-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary uppercase">
                Mensaje
              </span>
              <textarea
                id="contact-message"
                name="message"
                aria-label="Mensaje"
                required
                rows={4}
                className="rounded-lg border border-light-outline-variant px-4 py-3 font-body text-body-md text-light-on-surface"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="uceme-button-primary self-start"
            >
              <span className="material-symbols-outlined text-title-md">
                send
              </span>
              {submitting ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </form>
          <aside className="lg:col-span-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md">
              Información de contacto
            </h2>
            <div className="flex flex-col gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  Correo electrónico
                </span>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="block font-body text-body-md text-light-on-surface"
                >
                  {settings.contactEmail}
                </a>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  Dirección
                </span>
                <p className="font-body text-body-md">{settings.address}</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  Teléfono
                </span>
                <a
                  href={`tel:${settings.telephone}`}
                  className="block font-mono text-mono-sm"
                >
                  {settings.telephone}
                </a>
              </div>
              <div className="border-t border-light-outline-variant pt-gutter-md">
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  Horario
                </span>
                <p className="font-body text-body-md">
                  Lunes: 9:00–14:00
                  <br />
                  Martes a jueves: 15:30–20:00
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openBooking()}
              className="uceme-button-primary w-full"
            >
              <span className="material-symbols-outlined text-title-md">
                calendar_today
              </span>
              Reserva cita online
            </button>
          </aside>
        </div>
      </section>
    </>
  );
}
