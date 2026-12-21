import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SettingsContext from '../../SettingsContext';
import BookingContext from '../BookingContext';
import SpecialtyDetailPage from './SpecialtyDetailPage';

test('parathyroid detail uses configured contact information and booking action', () => {
  const openBooking = jest.fn();

  render(
    <MemoryRouter initialEntries={['/especialidades/paratiroidea']}>
      <SettingsContext.Provider
        value={{
          telephone: '914097423',
          address: 'Calle Doctor Esquerdo 83, Madrid',
          contactEmail: 'info@example.com',
          baseHref: '',
        }}
      >
        <BookingContext.Provider value={openBooking}>
          <Routes>
            <Route
              path="/especialidades/:slug"
              element={<SpecialtyDetailPage />}
            />
          </Routes>
        </BookingContext.Provider>
      </SettingsContext.Provider>
    </MemoryRouter>
  );

  expect(
    screen.getByRole('heading', { name: 'Cirugía Paratiroidea' })
  ).toBeTruthy();
  expect(
    screen.getByAltText(
      'Cirujano endocrino realizando una intervención de cirugía paratiroidea con lupas quirúrgicas'
    )
  ).toBeTruthy();
  expect(
    screen.getByRole('link', { name: 'info@example.com' }).getAttribute('href')
  ).toBe('mailto:info@example.com');
  expect(screen.getByText('Calle Doctor Esquerdo 83, Madrid')).toBeTruthy();
  expect(
    screen.getByRole('link', { name: '914097423' }).getAttribute('href')
  ).toBe('tel:914097423');

  fireEvent.click(screen.getByRole('button', { name: /Reserva cita/ }));

  expect(openBooking).toHaveBeenCalledWith();
});
