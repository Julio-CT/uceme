import * as React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from './pages/ContactPage';
import Layout from './Layout';
import { ThemeContext } from './ThemeContext';
import SettingsContext from '../SettingsContext';

jest.mock('./api-authorization/LoginMenu', () => () => null);

afterEach(() => {
  jest.restoreAllMocks();
});

test('contact booking button opens the shared booking modal', async () => {
  const fetchMock = jest.spyOn(window, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url === 'api/hospital') {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            idDatosPro: '1',
            nombre: 'Hospital de prueba',
          },
        ],
      } as Response);
    }

    if (url === 'api/appointment/days/1') {
      return Promise.resolve({
        ok: true,
        json: async () => [1, 2, 3, 4, 5, 6, 7],
      } as Response);
    }

    return Promise.resolve({
      ok: true,
      json: async () => ({
        direccion: 'Calle de prueba',
        telefono: '910000000',
        email: 'prueba@example.com',
      }),
    } as Response);
  });

  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <SettingsContext.Provider
        value={{
          telephone: '',
          address: '',
          contactEmail: '',
          baseHref: '',
        }}
      >
        <Layout>
          <ContactPage />
        </Layout>
      </SettingsContext.Provider>
    </MemoryRouter>
  );

  expect(screen.queryByRole('button', { name: 'Modo christmas' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Reserva cita online/ }));

  expect(await screen.findByText('Hospital de prueba')).toBeTruthy();
  expect(screen.getByText('Fecha')).toBeTruthy();
  expect(screen.getByLabelText('Nombre completo')).toBeTruthy();
  expect(screen.getByLabelText('Teléfono')).toBeTruthy();
  expect(screen.getByLabelText('Email de contacto')).toBeTruthy();
  expect(screen.getByRole('checkbox')).toBeTruthy();
  expect(
    screen
      .getByRole('button', { name: /Confirmar cita/ })
      .getAttribute('disabled')
  ).not.toBeNull();
  expect(fetchMock).toHaveBeenCalledWith('api/hospital');

  fireEvent.click(screen.getByRole('button', { name: /Hospital de prueba/ }));

  await waitFor(() => {
    expect(fetchMock).toHaveBeenCalledWith('api/appointment/days/1');
    expect(fetchMock).toHaveBeenCalledWith(
      'api/hospital/gethospital?hostpitalId=1'
    );
    expect(
      screen.getByRole('textbox', { name: 'Fecha' }).getAttribute('disabled')
    ).toBeNull();
  });
});

test('hides theme controls during automatic Christmas mode', () => {
  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <ThemeContext.Provider
        value={{ theme: 'christmas', setTheme: jest.fn() }}
      >
        <Layout>
          <div />
        </Layout>
      </ThemeContext.Provider>
    </MemoryRouter>
  );

  expect(
    screen.queryByRole('status', { name: 'Modo Navidad automático' })
  ).toBeNull();
  expect(screen.queryByRole('button', { name: /Modo / })).toBeNull();
});
