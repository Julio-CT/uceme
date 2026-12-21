import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SettingsContext from '../../SettingsContext';
import BookingContext from '../BookingContext';
import HomePage from './HomePage';

const doctors = [
  {
    idUsuario: 4,
    nombre: 'Iñaki',
    apellidos: 'Amunategui Prats',
    foto: '~/uploads/fotos/usu4.webp',
  },
  {
    idUsuario: 5,
    nombre: 'Enrique',
    apellidos: 'Mercader Cidoncha',
    foto: '~/uploads/fotos/usu5.webp',
  },
];

const jsonResponse = (body: unknown): Response =>
  ({
    ok: true,
    json: async () => body,
  }) as Response;

function renderHomepage(openBooking = jest.fn()) {
  jest.spyOn(window, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url.includes('home/getmedicominvista')) {
      return Promise.resolve(jsonResponse(doctors));
    }
    return Promise.resolve(jsonResponse([]));
  });

  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <SettingsContext.Provider
        value={{
          telephone: '914097423',
          address: 'Calle Doctor Esquerdo 83, Madrid',
          contactEmail: 'info@example.com',
          baseHref: '',
        }}
      >
        <BookingContext.Provider value={openBooking}>
          <HomePage />
        </BookingContext.Provider>
      </SettingsContext.Provider>
    </MemoryRouter>
  );

  return openBooking;
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('homepage uses backend doctors and carries the selected doctor into booking', async () => {
  const openBooking = renderHomepage();

  expect(await screen.findByText('Dr. Iñaki Amunategui')).toBeTruthy();
  expect(screen.getByAltText('Iñaki Amunategui Prats')).toBeTruthy();
  expect(
    screen.getByRole('link', { name: 'info@example.com' }).getAttribute('href')
  ).toBe('mailto:info@example.com');

  fireEvent.click(screen.getAllByRole('button', { name: /Pedir cita/ })[0]);

  expect(openBooking).toHaveBeenCalledWith({
    specialty: 'Cirugía',
    doctor: 'Iñaki Amunategui Prats',
  });
});

test('homepage care pathway tabs switch their selected panel', async () => {
  renderHomepage();

  await screen.findByText('Dr. Iñaki Amunategui');
  const diagnosisTab = screen.getByRole('tab', {
    name: /2\. Diagnóstico preciso/,
  });
  fireEvent.click(diagnosisTab);

  expect(diagnosisTab.getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('tabpanel').textContent).toContain(
    'Localización exacta y planificación personalizada'
  );
});
