import * as React from 'react';

type AppointmentHoursProps = {
  hours: string[];
  selectedHour: string;
  onSelectedHour: (value: string) => void;
};

export default function AppointmentHours({
  hours,
  selectedHour,
  onSelectedHour,
}: AppointmentHoursProps): React.ReactElement {
  return (
    <div
      className="grid grid-cols-3 gap-gutter-xs sm:grid-cols-4"
      role="group"
      aria-label="Horas disponibles"
    >
      {hours.map((hour) => {
        const selected = hour === selectedHour;
        return (
          <button
            key={hour}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelectedHour(hour)}
            className={`cursor-pointer rounded-lg border border-solid px-2 py-2 font-mono text-mono-sm tabular-nums transition-all duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
              selected
                ? 'border-transparent bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container-low dark:text-dark-on-surface dark:hover:border-dark-primary'
            }`}
          >
            {hour}
          </button>
        );
      })}
    </div>
  );
}
