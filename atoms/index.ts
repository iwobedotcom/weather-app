import { WritableAtom, atom } from 'jotai';
import { atomFamily } from 'jotai/utils';
import { fetchForecast, fetchLocation } from '../api/weatherdb';

function atomWithToggle(initialValue?: boolean): WritableAtom<boolean, [boolean?], void> {
  const anAtom = atom(initialValue, (get, set, nextValue?: boolean) => {
    const update = nextValue ?? !get(anAtom);
    set(anAtom, update);
  });

  return anAtom as WritableAtom<boolean, [boolean?], void>;
}

export const toggleInputAtom = atomWithToggle(true);

export const searchQueryAtom = atomFamily((query: { city: string; days: number }) =>
  atom(async () => {
    const forecast = await fetchForecast(query);
    return forecast;
  })
);

export const locationQueryAtom = atomFamily((query: { city: string }) =>
  atom(async () => {
    const location = await fetchLocation(query);
    return location;
  })
);
