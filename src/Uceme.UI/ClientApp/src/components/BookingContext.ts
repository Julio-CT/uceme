import * as React from 'react';

export type BookingOptions = { specialty?: string; doctor?: string };

const BookingContext = React.createContext<(options?: BookingOptions) => void>(
  () => undefined
);

export default BookingContext;
