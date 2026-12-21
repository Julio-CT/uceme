import * as React from 'react';
import { Link, useLocation } from 'react-router-dom';
import BookingModal from './BookingModal';
import BookingContext, { BookingOptions } from './BookingContext';
import LoginMenu from './api-authorization/LoginMenu';
import { ThemeContext } from './ThemeContext';

type LayoutProps = {
  children: React.ReactNode;
};

function themeIcon(mode: 'light' | 'dark'): string {
  return mode === 'light' ? 'light_mode' : 'dark_mode';
}

export default function Layout({ children }: LayoutProps): React.ReactElement {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [bookingOpen, setBookingOpen] = React.useState(false);
  const [bookingOptions, setBookingOpenOptions] =
    React.useState<BookingOptions>({});
  const { theme, setTheme } = React.useContext(ThemeContext);
  const location = useLocation();

  React.useEffect(() => setMenuOpen(false), [location.pathname]);

  const openBooking = React.useCallback((options: BookingOptions = {}) => {
    setBookingOpenOptions(options);
    setBookingOpen(true);
  }, []);

  const navItems = [
    ['/', 'Somos Uceme'],
    ['/especialidades', 'Especialidades'],
    ['/innovaciones-tecnicas', 'Innovaciones Técnicas'],
    ['/nuestro-equipo', 'Nuestro Equipo'],
    ['/blog', 'Blog'],
    ['/contacto', 'Contacto'],
  ] as const;

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body flex flex-col">
      {theme === 'christmas' && (
        <div className="bg-light-primary text-light-on-primary border-b border-light-outline-variant">
          <div className="max-w-6xl mx-auto px-page-margin py-1.5 flex items-center justify-center gap-2 text-center">
            <span className="material-symbols-outlined text-title-md">
              ac_unit
            </span>
            <span className="font-label text-label-sm">
              Felices Fiestas · El equipo de UCEME te desea salud y bienestar
              esta Navidad
            </span>
            <span className="material-symbols-outlined text-title-md">
              park
            </span>
          </div>
        </div>
      )}
      <header className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t-0 border-r-0 border-b border-l-0 border-solid border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
          <Link
            to="/"
            className="flex items-center gap-gutter-sm rounded no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
          >
            <div className="w-10 h-10 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg">
                medical_services
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-primary dark:text-dark-primary leading-none">
                UCEME
              </span>
              <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Cirugía Endocrinometabólica
              </span>
            </div>
          </Link>
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-0"
          >
            {navItems.map(([path, label]) => {
              const active =
                path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(path);
              return (
                <Link
                  key={path}
                  to={path}
                  aria-current={active ? 'page' : undefined}
                  className={`px-2.5 py-2 whitespace-nowrap no-underline font-label text-label-lg ${
                    active
                      ? 'border-t-0 border-r-0 border-b-2 border-l-0 border-solid border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                      : 'rounded text-light-on-surface-variant dark:text-dark-on-surface-variant transition-colors duration-state-change ease-out hover:text-light-primary dark:hover:text-dark-primary'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-gutter-sm">
            <div className="hidden lg:flex">
              <LoginMenu />
            </div>
            {theme !== 'christmas' && (
              <div className="hidden sm:inline-flex items-center rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-0.5">
                {(['light', 'dark'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTheme(mode)}
                    aria-label={`Modo ${mode}`}
                    className={`inline-flex h-8 w-8 cursor-pointer appearance-none items-center justify-center rounded-full border-0 p-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                      theme === mode
                        ? 'bg-light-surface-container-lowest text-light-primary dark:bg-dark-surface-container-lowest dark:text-dark-primary'
                        : 'bg-transparent text-light-on-surface-variant hover:text-light-primary dark:bg-transparent dark:text-dark-on-surface-variant dark:hover:text-dark-primary'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-title-md"
                    >
                      {themeIcon(mode)}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => openBooking()}
              className="uceme-button-primary uceme-button-compact shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md">
                calendar_today
              </span>
              <span className="hidden sm:inline">Reserva cita</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu-drawer"
              aria-label={
                menuOpen
                  ? 'Cerrar menú de navegación'
                  : 'Abrir menú de navegación'
              }
              className="uceme-icon-button lg:hidden h-10 w-10"
            >
              <span className="material-symbols-outlined">
                {menuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
        <nav
          id="mobile-menu-drawer"
          aria-label="Menú móvil"
          className={`${
            menuOpen ? '' : 'hidden'
          } lg:hidden border-t border-r-0 border-b-0 border-l-0 border-solid border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex flex-col gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest`}
        >
          {navItems.map(([path, label]) => {
            const active =
              path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-2.5 rounded-lg no-underline font-label text-label-lg ${
                  active
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>
      <BookingContext.Provider value={openBooking}>
        <main className="flex-1">{children}</main>
      </BookingContext.Provider>
      <footer className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-page-margin py-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            UCEME · Unidad de Cirugía Endocrinometabólica Especializada
          </p>
          <div className="flex items-center gap-gutter-lg">
            <Link
              to="/condiciones"
              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant no-underline hover:text-light-primary dark:hover:text-dark-primary"
            >
              Aviso legal
            </Link>
            <Link
              to="/condiciones"
              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant no-underline hover:text-light-primary dark:hover:text-dark-primary"
            >
              Política de privacidad
            </Link>
            <Link
              to="/contacto"
              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant no-underline hover:text-light-primary dark:hover:text-dark-primary"
            >
              Contacto
            </Link>
          </div>
        </div>
      </footer>
      <BookingModal
        modal={bookingOpen}
        toggle={() => setBookingOpen((open) => !open)}
        initialSpecialty={bookingOptions.specialty}
        initialDoctor={bookingOptions.doctor}
      />
    </div>
  );
}
