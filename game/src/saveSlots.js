// Save slots: three places on the ramp wall, kept in localStorage. A slot holds the best
// score, the sortie reached and the seed, so a run can be picked up where it stopped.

const KEY = 'last-lantern-slots/1';

export function createSlots() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    stored = null;
  }
  return {
    slots: Array.isArray(stored?.slots) && stored.slots.length === 3 ? stored.slots : [null, null, null],
    best: stored?.best ?? 0
  };
}

export function saveSlot(slots, index, data) {
  const i = Math.max(0, Math.min(2, index));
  slots.slots[i] = { ...data, at: new Date().toISOString() };
  slots.best = Math.max(slots.best, data.score ?? 0);
  persist(slots);
  return slots;
}

export function loadSlot(slots, index) {
  return slots.slots[Math.max(0, Math.min(2, index))] ?? null;
}

export function bestOf(slots) {
  return slots.best;
}

export function persist(slots) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ slots: slots.slots, best: slots.best }));
  } catch {
    // A browser that refuses storage still plays: the slot just is not kept.
  }
  return slots;
}
