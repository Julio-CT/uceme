import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import SettingsContext from '../../SettingsContext';
import ContactPage from './ContactPage';

afterEach(() => {
  jest.restoreAllMocks();
});

test('successful contact submission clears the form without an error', async () => {
  const fetchMock = jest.spyOn(window, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ status: 200 }),
  } as Response);

  render(
    <SettingsContext.Provider
      value={{
        telephone: '',
        address: '',
        contactEmail: '',
        baseHref: '',
      }}
    >
      <ContactPage />
    </SettingsContext.Provider>
  );

  fireEvent.change(screen.getByLabelText('Nombre y apellidos'), {
    target: { value: 'Paciente de prueba' },
  });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), {
    target: { value: 'qa@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Mensaje'), {
    target: { value: 'Mensaje de validación local' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/ }));

  expect(
    await screen.findByText('Gracias. Hemos recibido tu mensaje.')
  ).toBeTruthy();
  expect(
    screen.queryByText(/Lo sentimos, el envío ha fallado/)
  ).toBeNull();
  expect(
    (screen.getByLabelText('Nombre y apellidos') as HTMLInputElement).value
  ).toBe('');
  expect(fetchMock).toHaveBeenCalledWith(
    'api/contact/contactemail',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        name: 'Paciente de prueba',
        email: 'qa@example.com',
        message: 'Mensaje de validación local',
      }),
    })
  );
});
