export interface Room {
  id: number;
  booked: boolean;
}

/** Stands in for a server that sends rooms page by page. Nobody has ever found the room 404. */
export const ALL_ROOMS: readonly Room[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: index + 1,
  booked: false,
})).filter(({ id }) => id !== 404);
