import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { DateTime } from 'luxon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cat, EMPTY_PET, Pet } from './pet';
import { ageFrom, petSchema } from './pet.schema';

describe('petSchema', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 5, 15, 12) }));
  afterEach(() => vi.useRealTimers());

  /** Errors in the form of "field: kind". */
  function errors(petType: Pet['petType'], cat: Partial<Cat> = {}) {
    const pet = signal<Pet>({ petType, cat: { ...EMPTY_PET.cat, name: 'Mruczek', age: 3, ...cat } });
    return TestBed.runInInjectionContext(() => form(pet, petSchema))()
      .errorSummary()
      .map(({ kind, fieldTree }) => `${fieldTree().keyInParent()}: ${kind}`);
  }

  it.each<{ problem: string; cat: Partial<Cat>; expected: string[] }>([
    { problem: 'nothing', cat: {}, expected: [] },
    { problem: 'no name', cat: { name: '' }, expected: ['name: required'] },
    { problem: 'no age', cat: { age: null }, expected: ['age: required'] },
    { problem: 'a negative age', cat: { age: -1 }, expected: ['age: unrealistic-age'] },
    { problem: 'age 0', cat: { age: 0 }, expected: [] },
    { problem: 'age 100', cat: { age: 100 }, expected: ['age: unrealistic-age'] },
    { problem: 'a long description', cat: { description: 'x'.repeat(201) }, expected: ['description: maxLength'] },
    { problem: 'too little beauty', cat: { beauty: 4 }, expected: ['beauty: low-beauty'] },
    { problem: 'an unknown breed', cat: { purebred: true }, expected: ['breed: required'] },
    { problem: 'a matching birthday', cat: { birthday: DateTime.local(2023, 6, 15) }, expected: [] },
    {
      problem: 'a birthday one day too late',
      cat: { birthday: DateTime.local(2023, 6, 16) },
      expected: ['birthday: age-mismatch'],
    },
  ])('should report a cat with $problem as $expected', ({ cat, expected }) => {
    expect(errors('cat', cat)).toEqual(expected);
  });

  it('should check the fields of a cat only for a cat', () => {
    expect(errors('', { name: '' })).toEqual(['petType: required']);
    expect(errors('dog', { name: '' })).toEqual([]);
  });

  it.each([
    { birthday: DateTime.local(2020, 6, 14), age: 6 },
    { birthday: DateTime.local(2020, 6, 15), age: 6 },
    { birthday: DateTime.local(2020, 6, 16), age: 5 },
    { birthday: DateTime.local(2026, 1, 1), age: 0 },
  ])('should count $age full years', ({ birthday, age }) => {
    expect(ageFrom(birthday)).toBe(age);
  });
});
