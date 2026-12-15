import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { addEntities, updateEntity, withEntities } from '@ngrx/signals/entities';
import { ALL_ROOMS, Room } from './room';

const PAGE_SIZE = 50;

export const RoomsStore = signalStore(
  withEntities<Room>(),
  withState<{ selectedId: number | undefined }>({ selectedId: undefined }),
  withProps(() => ({ total: ALL_ROOMS.length })),
  withComputed(({ entities, entityMap, selectedId }) => ({
    selectedRoom: computed(() => {
      const id = selectedId();
      return id === undefined ? undefined : entityMap()[id];
    }),
    bookedRooms: computed(() => entities().filter(({ booked }) => booked)),
  })),
  withMethods((store) => ({
    loadNextPage() {
      const loaded = store.ids().length;
      patchState(store, addEntities(ALL_ROOMS.slice(loaded, loaded + PAGE_SIZE)));
    },
    select(room: Room | undefined) {
      patchState(store, { selectedId: room?.id });
    },
    /** Books a room or cancels its reservation, which also closes its details. */
    setBooked({ id }: Room, booked: boolean) {
      patchState(store, updateEntity({ id, changes: { booked } }), { selectedId: undefined });
    },
  })),
  withHooks({ onInit: ({ loadNextPage }) => loadNextPage() })
);
