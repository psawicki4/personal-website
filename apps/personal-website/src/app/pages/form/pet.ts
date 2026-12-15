import { DateTime } from 'luxon';

export const BREEDS = [
  'sphynx',
  'siberian',
  'norwegian-forest',
  'bengal',
  'siamese',
  'ragdoll',
  'russian-blue',
  'persian',
  'maine-coon',
  'british-shorthair',
  'other',
] as const;

export type Breed = (typeof BREEDS)[number];

export interface Cat {
  name: string;
  birthday: DateTime | null;
  /** In years. */
  age: number | null;
  description: string;
  purebred: boolean;
  breed: Breed | null;
  toys: string[];
  beauty: number;
  malice: number;
}

export interface Pet {
  petType: 'cat' | 'dog' | '';
  cat: Cat;
}

export const EMPTY_PET: Pet = {
  petType: '',
  cat: {
    name: '',
    birthday: null,
    age: null,
    description: '',
    purebred: false,
    breed: null,
    toys: [],
    beauty: 5,
    malice: 0,
  },
};
