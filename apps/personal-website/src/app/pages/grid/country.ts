export interface Country {
  name: string;
  capital?: string;
  region: string;
  population: number;
  area?: number;
  independent: boolean;
  languages: { name: string }[];
}

/** Checks the answer of the API, which can change without notice. */
export function parseCountries(answer: unknown): Country[] {
  if (Array.isArray(answer) && answer.every(isCountry)) {
    return answer;
  }
  throw new Error('This is not a list of countries');
}

function isCountry(value: unknown): value is Country {
  return (
    isObject(value) &&
    typeof value['name'] === 'string' &&
    ['string', 'undefined'].includes(typeof value['capital']) &&
    typeof value['region'] === 'string' &&
    typeof value['population'] === 'number' &&
    ['number', 'undefined'].includes(typeof value['area']) &&
    typeof value['independent'] === 'boolean' &&
    Array.isArray(value['languages']) &&
    value['languages'].every((language) => isObject(language) && typeof language['name'] === 'string')
  );
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
