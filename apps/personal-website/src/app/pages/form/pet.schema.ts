import { hidden, max, maxLength, min, required, schema, validate } from '@angular/forms/signals';
import dayjs from 'dayjs';
import { DateTime } from 'luxon';
import { Pet } from './pet';

/** Full years that have passed since the birthday. */
export function ageFrom(birthday: DateTime) {
  return dayjs().diff(birthday.toJSDate(), 'year');
}

/** Messages for every kind of error are in the translations, under `FORM.errors`. */
export const petSchema = schema<Pet>(({ petType, cat }) => {
  required(petType);
  hidden(cat, { when: ({ valueOf }) => valueOf(petType) !== 'cat' });

  required(cat.name);

  validate(cat.birthday, ({ value, valueOf }) => {
    const birthday = value();
    const age = valueOf(cat.age);
    return birthday && age !== null && age !== ageFrom(birthday) ? { kind: 'age-mismatch' } : undefined;
  });

  required(cat.age);
  min(cat.age, 0, { error: { kind: 'unrealistic-age' } });
  max(cat.age, 99, { error: { kind: 'unrealistic-age' } });

  maxLength(cat.description, 200);

  hidden(cat.breed, { when: ({ valueOf }) => !valueOf(cat.purebred) });
  required(cat.breed);

  min(cat.beauty, 5, { error: { kind: 'low-beauty' } });
});
