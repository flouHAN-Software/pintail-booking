import { useRef } from 'react';

// The last value that was not null. A sheet keeps showing what it showed while it fades out, instead
// of going blank the moment it is told to close.
export function useLast<T>(value: T | null): T | null {
  const last = useRef(value);
  if (value !== null) last.current = value;
  return last.current;
}
