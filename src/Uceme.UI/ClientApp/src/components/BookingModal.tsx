/* eslint-disable react/require-default-props */
import * as React from 'react';
import { Modal } from 'reactstrap';
import DatePicker from 'reactstrap-date-picker2';
import AppointmentHours from './appointment-sections/AppointmentHours';
import SettingsContext, { Settings } from '../SettingsContext';
import './BookingModal.scss';

type Hospital = {
  idDatosPro: string;
  nombre?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
};

type BookingModalProps = {
  toggle: () => void;
  modal?: boolean;
  initialSpecialty?: string;
  initialDoctor?: string;
};

type AppointmentHoursResponse = {
  hours: string[];
};

function BookingModal({
  modal = false,
  toggle,
  initialSpecialty = undefined,
  initialDoctor = undefined,
}: BookingModalProps): JSX.Element {
  const [alertModal, setAlertModal] = React.useState<boolean>(false);
  const alertToggle = () => setAlertModal(!alertModal);
  const [alertMessage, setAlertMessage] = React.useState<string>('');
  const [error, setError] = React.useState<string | null>(null);

  const settings: Settings = React.useContext(SettingsContext);
  const inputName = 'reactstrap_date_picker_basic';
  const [showHours, setShowHours] = React.useState<boolean>(false);
  const defaultDisabledDays = [0, 1, 2, 3, 4, 5, 6];
  const [disabledDays, setDisabledDays] =
    React.useState<number[]>(defaultDisabledDays);
  const [hospitalsFetched, setHospitalsFetched] =
    React.useState<boolean>(false);
  const [daysFetched, setDaysFetched] = React.useState<boolean>(false);
  const [hospitalId, setHospitalId] = React.useState<string>();
  const [hospitals, setHospitals] = React.useState<Hospital[]>();
  const [selectedHospitalName, setSelectedHospitalName] =
    React.useState<string>();
  const [selectedHospitalDetails, setSelectedHospitalDetails] = React.useState<
    Hospital & { direccion?: string; telefono?: string; email?: string }
  >();
  const [selectedDay, setDay] = React.useState<string>(
    `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`
  );
  const [hours, setHours] = React.useState<string[]>([]);
  const [selectedHour, setSelectedHour] = React.useState<string>();
  const [email, setEmail] = React.useState<string>();
  const [name, setName] = React.useState<string>();
  const [phone, setPhone] = React.useState<string>();
  const [extraInfo, setExtraInfo] = React.useState<string>();
  const [acceptTC, setAcceptTC] = React.useState<boolean>(false);
  const weekStart = 1;

  const [validationErrors, setValidationErrors] = React.useState<{
    hospital: string;
    day: string;
    hour: string;
    email: string;
    name: string;
    phone: string;
    acceptTC: string;
  }>({
    hospital: '',
    day: '',
    hour: '',
    email: '',
    name: '',
    phone: '',
    acceptTC: '',
  });

  const resetForm = () => {
    setShowHours(false);
    setAcceptTC(false);
    setName(undefined);
    setPhone(undefined);
    setEmail(undefined);
    setExtraInfo(undefined);
    setSelectedHour(undefined);
    setHours([]);
    setValidationErrors({
      hospital: '',
      day: '',
      hour: '',
      email: '',
      name: '',
      phone: '',
      acceptTC: '',
    });
  };

  const fetchHospitals = React.useCallback(
    async (baseHref: string) => {
      if (!hospitalsFetched) {
        try {
          const response = await fetch(`${baseHref}api/hospital`);
          if (!response.ok) {
            throw new Error(`Error fetching hospitals: ${response.statusText}`);
          }

          const resp: Hospital[] = await response.json();
          resetForm();
          setHospitals(resp);
          setDisabledDays([0, 1, 2, 3, 4, 5, 6]);
          setHospitalsFetched(true);
          setError(null);
        } catch (err) {
          setError('Error loading hospitals. Please try again later.');
          setHospitalsFetched(false);
        }
      }
    },
    [hospitalsFetched]
  );

  const fetchDays = async (
    hospital: string,
    baseHref: string,
    forceFetch: boolean
  ) => {
    if (!daysFetched || forceFetch) {
      try {
        const response = await fetch(
          `${baseHref}api/appointment/days/${hospital}`
        );
        if (!response.ok) {
          throw new Error(`Error fetching days: ${response.statusText}`);
        }

        const resp: number[] = await response.json();
        setDisabledDays(
          [0, 1, 2, 3, 4, 5, 6].filter((el) => !resp.includes(el + 1))
        );
        setDaysFetched(true);
        setError(null);
      } catch (err) {
        setError('Error loading available days. Please try again later.');
        setDaysFetched(false);
      }
    }
  };

  const fetchHours = async (date: string, baseHref: string) => {
    setShowHours(false);
    setHours([]);
    setSelectedHour(undefined);
    if (!hospitalId) return;

    const day = new Date(date);
    const params = new URLSearchParams({
      weekDay: day.getDay().toString(),
      hospitalId: hospitalId?.toString() || '',
      day: day.getDate().toString(),
      month: (day.getMonth() + 1).toString(),
      year: day.getFullYear().toString(),
    });

    try {
      const response = await fetch(
        `${baseHref}api/appointment/hours?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Error fetching hours: ${response.statusText}`);
      }

      const resp: AppointmentHoursResponse = await response.json();
      setHours(resp.hours);
      setShowHours(true);
      setError(null);
    } catch (err) {
      setError('Error loading available hours. Please try again later.');
      setHours([]);
      setShowHours(false);
    }
  };

  const selectHospital = (hospital: string, forceFetch: boolean) => {
    if (settings) {
      setHospitalId(hospital);
      setSelectedHospitalName(
        hospitals?.find((item) => item.idDatosPro === hospital)?.nombre
      );
      setSelectedHospitalDetails(undefined);
      setDaysFetched(false);
      setShowHours(false);
      setHours([]);
      setSelectedHour(undefined);
      setDay(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
      fetch(
        `${settings.baseHref}api/hospital/gethospital?hostpitalId=${hospital}`
      )
        .then((response) => (response.ok ? response.json() : undefined))
        .then((details: Hospital | undefined) => {
          if (details) setSelectedHospitalDetails(details);
        })
        .catch(() => setSelectedHospitalDetails(undefined));
      fetchDays(hospital, settings.baseHref, forceFetch);
    }
  };

  const selectHour = (hour: string) => {
    setSelectedHour(hour);
  };

  const selectDay = (value: string) => {
    if (settings && hospitalId) {
      fetchHours(value, settings.baseHref);
      setDay(value);
    }
  };

  let hoursMessage = 'Selecciona una fecha para consultar los horarios.';
  if (!hospitalId) {
    hoursMessage =
      'Selecciona un centro para consultar las fechas y horarios disponibles.';
  } else if (showHours) {
    hoursMessage = 'No hay horas disponibles para esta fecha.';
  }

  const handleValidation = () => {
    const errors = {
      hospital: '',
      day: '',
      hour: '',
      email: '',
      name: '',
      phone: '',
      acceptTC: '',
    };

    let formIsValid = true;

    if (!hospitalId) {
      formIsValid = false;
      errors.hospital = 'Selecciona un centro de atención';
    }

    if (!selectedDay) {
      formIsValid = false;
      errors.day = 'Este campo es obligatorio';
    }

    if (!selectedHour) {
      formIsValid = false;
      errors.hour = 'Este campo es obligatorio';
    }

    if (!email) {
      formIsValid = false;
      errors.email = 'Este campo es obligatorio';
    }

    if (typeof email !== 'undefined') {
      const lastAtPos = email.lastIndexOf('@');
      const lastDotPos = email.lastIndexOf('.');

      if (
        !(
          lastAtPos < lastDotPos &&
          lastAtPos > 0 &&
          email.indexOf('@@') === -1 &&
          lastDotPos > 2 &&
          email.length - lastDotPos > 2
        )
      ) {
        formIsValid = false;
        errors.email = 'El email no es válido';
      }
    }

    if (!name) {
      formIsValid = false;
      errors.name = 'Este campo es obligatorio';
    } else if (name.length < 4) {
      formIsValid = false;
      errors.name = 'El nombre debe tener al menos 4 caracteres';
    } else if (!name.includes(' ')) {
      formIsValid = false;
      errors.name = 'Por favor, introduce nombre y apellidos';
    } else if (!/^[a-zA-ZÀ-ÿ\s]*$/.test(name)) {
      formIsValid = false;
      errors.name = 'El nombre no puede contener caracteres especiales';
    }

    if (!phone) {
      formIsValid = false;
      errors.phone = 'Este campo es obligatorio';
    } else if (!/^[0-9+\s]+$/.test(phone)) {
      formIsValid = false;
      errors.phone =
        'El teléfono solo puede contener números, espacios y el símbolo "+"';
    }

    if (!acceptTC) {
      formIsValid = false;
      errors.acceptTC = 'Este campo es obligatorio';
    }

    setValidationErrors(errors);
    return formIsValid;
  };

  const submitForm = async () => {
    if (handleValidation() && settings) {
      const day = new Date(selectedDay);

      // Sanitize user inputs to prevent security issues
      const sanitizedData = {
        weekDay: day.getDay(),
        hospitalId: parseInt(hospitalId || '0', 10),
        day: day.getDate(),
        month: day.getMonth() + 1,
        year: day.getFullYear(),
        hour: selectedHour,
        name: name?.trim().substring(0, 100) || '', // Limit length and trim
        phone: phone?.trim().substring(0, 20) || '', // Limit length and trim
        email: email?.trim().toLowerCase().substring(0, 100) || '', // Limit length, trim, and lowercase
        extraInfo: extraInfo ? extraInfo.trim().substring(0, 500) : '', // Optional field with length limit
      };

      try {
        // console.log('Submitting appointment data:', sanitizedData);
        const response = await fetch(
          `${settings.baseHref}api/appointment/addappointment`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(sanitizedData),
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          // console.error('Server error response:', errorText);
          throw new Error(
            `Error creating appointment: ${response.statusText}. ${errorText}`
          );
        }

        const resp: boolean = await response.json();
        if (resp) {
          setAlertMessage(
            'Cita previa registrada correctamente. Recibirá un email con la confimación. Muchas gracias.'
          );
        } else {
          setAlertMessage(
            'Cita previa registrada correctamente. El envio del correo con la confimación ha fallado, pero su cita queda registrada. Muchas gracias.'
          );
        }
        alertToggle();
        resetForm();
        toggle();
        setError(null);
      } catch (err) {
        // console.error('Error submitting appointment:', err);
        setError(
          err instanceof Error
            ? err.message
            : 'Error registering appointment. Please try again later.'
        );
        setAlertMessage(
          'Lo sentimos, ha ocurrido un error registrando tu cita previa. Por favor, inténtelo en unos minutos o pongase en contacto por teléfono con nosotros.'
        );
        alertToggle();
      }
    }
  };

  React.useEffect(() => {
    if (settings && modal) {
      fetchHospitals(settings.baseHref);
    }
  }, [settings, modal, fetchHospitals]);

  React.useEffect(() => {
    if (!initialSpecialty || !hospitals || hospitalId) return;
    const matchedHospital = hospitals.find(
      (hospital) =>
        hospital.nombre?.toLowerCase().includes(initialSpecialty.toLowerCase())
    );
    if (matchedHospital) {
      selectHospital(matchedHospital.idDatosPro, true);
    }
  }, [hospitals, initialSpecialty, hospitalId, settings]);

  return (
    <>
      <Modal
        isOpen={modal}
        toggle={toggle}
        labelledBy="booking-modal-title"
        className="uceme-booking-dialog"
        contentClassName="uceme-booking-content"
      >
        <header className="flex items-start justify-between gap-gutter-md bg-light-primary px-gutter-xl py-gutter-lg text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-light-on-primary-container dark:text-dark-on-primary-container">
              {selectedHospitalName ?? 'Unidad UCEME'}
            </span>
            <h2
              id="booking-modal-title"
              className="font-headline text-headline-md text-light-on-primary dark:text-dark-on-primary"
            >
              Reserva tu cita
            </h2>
            <p className="font-body text-body-md text-light-on-primary dark:text-dark-on-primary">
              {selectedHospitalDetails?.direccion || settings.address}
            </p>
            {initialDoctor && (
              <p className="font-body text-body-md text-light-on-primary dark:text-dark-on-primary">
                Especialista: {initialDoctor}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label="Cerrar reserva"
            className="uceme-icon-button h-10 w-10 shrink-0 border-light-primary-container bg-light-primary-container text-light-on-primary hover:bg-light-surface-container-lowest hover:text-light-primary dark:border-dark-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary dark:hover:bg-dark-surface-container-lowest dark:hover:text-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg">
              close
            </span>
          </button>
        </header>
        <form
          className="flex flex-col gap-gutter-lg overflow-y-auto p-gutter-xl"
          onSubmit={(event) => event.preventDefault()}
        >
          {error && (
            <div
              className="rounded-lg border border-light-error-container bg-light-error-container p-gutter-md font-body text-body-md text-light-on-error-container"
              role="alert"
            >
              {error}
            </div>
          )}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="mb-1 font-label text-label-sm uppercase text-light-secondary dark:text-dark-secondary">
              Centro de atención
            </legend>
            {hospitalsFetched && hospitals && hospitals.length > 0 && (
              <div
                className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3"
                role="group"
                aria-label="Centros de atención"
              >
                {hospitals.map((hospital) => {
                  const selected = hospitalId === hospital.idDatosPro;
                  return (
                    <button
                      key={hospital.idDatosPro}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectHospital(hospital.idDatosPro, true)}
                      className={`flex cursor-pointer items-center gap-gutter-sm rounded-lg border border-solid px-4 py-3 text-left transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                        selected
                          ? 'border-2 border-light-primary bg-light-surface-container-lowest text-light-primary dark:border-dark-primary dark:bg-dark-surface-container-lowest dark:text-dark-primary'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:border-dark-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md">
                        local_hospital
                      </span>
                      <span className="font-label text-label-lg">
                        {hospital.nombre}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {hospitalsFetched && hospitals?.length === 0 && (
              <p
                className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                role="status"
              >
                No hay centros de atención disponibles.
              </p>
            )}
          </fieldset>
          {!hospitalsFetched && !error && (
            <p
              className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              role="status"
            >
              Cargando centros de atención...
            </p>
          )}
          <div className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12">
            <div className="flex flex-col gap-gutter-xs md:col-span-5">
              <span
                id="date-label"
                className="font-label text-label-sm uppercase text-light-secondary dark:text-dark-secondary"
              >
                Fecha
              </span>
              <DatePicker
                customControl={
                  <input
                    id="dateForm"
                    type="text"
                    aria-label="Fecha"
                    disabled={!hospitalId || !daysFetched}
                  />
                }
                name={inputName}
                value={selectedDay}
                disabled={!hospitalId || !daysFetched}
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:focus:border-dark-primary dark:focus:ring-dark-primary"
                dateFormat="DD/MM/YYYY"
                placeholder="Selecciona una fecha"
                onChange={(value: string) => selectDay(value)}
                disabledWeekDays={disabledDays}
                weekStartsOn={weekStart}
                minDate={`${new Date()
                  .toISOString()
                  .slice(0, 10)}T00:00:00.000Z`}
                showClearButton={false}
              />
            </div>
            <div className="flex flex-col gap-gutter-xs md:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm uppercase text-light-secondary dark:text-dark-secondary">
                  Hora disponible
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedHour
                    ? `Hora seleccionada: ${selectedHour}`
                    : 'Selecciona una hora'}
                </span>
              </div>
              {showHours && hours.length > 0 ? (
                <AppointmentHours
                  hours={hours}
                  selectedHour={selectedHour ?? ''}
                  onSelectedHour={selectHour}
                />
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {hoursMessage}
                </p>
              )}
            </div>
          </div>
          <section className="flex flex-col gap-gutter-md border-t border-light-outline-variant pt-gutter-md dark:border-dark-outline-variant">
            <h3 className="font-label text-label-sm uppercase text-light-secondary dark:text-dark-secondary">
              Tus datos de contacto
            </h3>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label
                  htmlFor="nameForm"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Nombre completo
                  <input
                    type="text"
                    name="nameForm"
                    id="nameForm"
                    value={name ?? ''}
                    placeholder="Ej. Laura Martínez García"
                    onChange={(event) => setName(event.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant dark:focus:border-dark-primary dark:focus:ring-dark-primary"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="phoneForm"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Teléfono
                  <input
                    type="tel"
                    name="phoneForm"
                    id="phoneForm"
                    value={phone ?? ''}
                    placeholder="600 123 456"
                    onChange={(event) => setPhone(event.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant dark:focus:border-dark-primary dark:focus:ring-dark-primary"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emailForm"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Email de contacto
                  <input
                    type="email"
                    name="emailForm"
                    id="emailForm"
                    value={email ?? ''}
                    placeholder="nombre@correo.es"
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className="mt-1 w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant dark:focus:border-dark-primary dark:focus:ring-dark-primary"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label
                  htmlFor="notesForm"
                  className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Observaciones (opcional)
                  <textarea
                    name="notes"
                    id="notesForm"
                    rows={2}
                    value={extraInfo ?? ''}
                    placeholder="Indica brevemente el motivo de tu consulta..."
                    onChange={(event) => setExtraInfo(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant dark:focus:border-dark-primary dark:focus:ring-dark-primary"
                  />
                </label>
              </div>
            </div>
            <label
              htmlFor="acceptTC"
              className="flex cursor-pointer items-start gap-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              <input
                id="acceptTC"
                type="checkbox"
                checked={acceptTC}
                onChange={() => setAcceptTC(!acceptTC)}
                className="mt-1 accent-light-primary"
              />
              <span>
                Acepto la{' '}
                <a
                  href="/condiciones"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-light-primary underline dark:text-dark-primary"
                >
                  cláusula de protección de datos
                </a>
              </span>
            </label>
          </section>
          {Object.values(validationErrors).some(
            (errorMessage) => errorMessage !== ''
          ) && (
            <div
              className="rounded-lg bg-light-error-container p-gutter-md font-body text-body-md text-light-on-error-container"
              role="alert"
            >
              {Object.entries(validationErrors).map(
                ([field, message]) =>
                  message && (
                    <div key={field} className="mb-1 last:mb-0">
                      {message}
                    </div>
                  )
              )}
            </div>
          )}
          <footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-lg dark:border-dark-outline-variant">
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ¿Dudas? Llama al{' '}
              <a
                href={`tel:${settings.telephone}`}
                className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {settings.telephone}
              </a>
            </span>
            <div className="flex w-full flex-wrap justify-end gap-gutter-sm sm:w-auto">
              <button
                type="button"
                onClick={toggle}
                className="uceme-button-secondary"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  !hospitalId ||
                  !selectedDay ||
                  !selectedHour ||
                  !name ||
                  !email ||
                  !phone ||
                  !acceptTC
                }
                onClick={submitForm}
                className="uceme-button-primary"
              >
                <span className="material-symbols-outlined text-title-md">
                  check
                </span>
                Confirmar cita
              </button>
            </div>
          </footer>
        </form>
      </Modal>
      <Modal
        isOpen={alertModal}
        toggle={alertToggle}
        labelledBy="booking-alert-title"
        className="uceme-booking-dialog"
        contentClassName="uceme-booking-content"
      >
        <div className="flex flex-col gap-gutter-lg p-gutter-xl">
          <h2
            id="booking-alert-title"
            className="font-headline text-headline-md"
          >
            Estado de la reserva
          </h2>
          <p className="font-body text-body-lg" role="status">
            {alertMessage}
          </p>
          <button
            type="button"
            onClick={alertToggle}
            className="uceme-button-primary self-end"
          >
            Cerrar
          </button>
        </div>
      </Modal>
    </>
  );
}

export default BookingModal;
