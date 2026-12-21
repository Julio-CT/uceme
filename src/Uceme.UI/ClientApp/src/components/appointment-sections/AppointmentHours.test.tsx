import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import AppointmentHours from './AppointmentHours';

test('renders updated availability and reports the selected hour', () => {
  const onSelectedHour = jest.fn();
  const { rerender } = render(
    <AppointmentHours
      hours={['09:30', '10:00']}
      selectedHour="09:30"
      onSelectedHour={onSelectedHour}
    />
  );

  expect(
    screen.getByRole('button', { name: '09:30' }).getAttribute('aria-pressed')
  ).toBe('true');

  rerender(
    <AppointmentHours
      hours={['15:40', '16:00']}
      selectedHour=""
      onSelectedHour={onSelectedHour}
    />
  );

  expect(screen.queryByRole('button', { name: '09:30' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '16:00' }));
  expect(onSelectedHour).toHaveBeenCalledWith('16:00');
});
