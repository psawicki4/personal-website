import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { RoomsStore } from './rooms.store';

describe('RoomsStore', () => {
  let store: InstanceType<typeof RoomsStore>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [RoomsStore] });
    store = TestBed.inject(RoomsStore);
  });

  const room = (id: number) => {
    const found = store.entityMap()[id];
    if (!found) {
      throw new Error(`The room ${id} is not loaded`);
    }
    return found;
  };

  it('should load rooms page by page', () => {
    expect(store.ids()).toHaveLength(50);

    store.loadNextPage();

    expect(store.ids()).toHaveLength(100);
    expect(store.ids().at(-1)).toBe(100);
  });

  it('should stop at the last room and never find the room 404', () => {
    for (let page = 0; page < 250; page++) {
      store.loadNextPage();
    }

    expect(store.ids()).toHaveLength(store.total);
    expect(store.ids().at(-1)).toBe(10_000);
    expect(store.ids()).not.toContain(404);
  });

  it('should show the details of a room until they are closed', () => {
    store.select(room(7));
    expect(store.selectedRoom()).toBe(room(7));

    store.select(undefined);
    expect(store.selectedRoom()).toBeUndefined();
  });

  it('should book a room, close its details and cancel the reservation', () => {
    store.select(room(7));

    store.setBooked(room(7), true);
    expect(store.bookedRooms()).toEqual([{ id: 7, booked: true }]);
    expect(store.selectedRoom()).toBeUndefined();

    store.setBooked(room(7), false);
    expect(store.bookedRooms()).toEqual([]);
  });

  it('should keep reservations when more rooms are loaded', () => {
    store.setBooked(room(7), true);

    store.loadNextPage();

    expect(store.bookedRooms()).toEqual([{ id: 7, booked: true }]);
  });
});
