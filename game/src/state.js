// Game state for The Cartographer's Vault: three chained locks on one door.
// Lock 1 (keypad) is answered by the stopped clock, lock 2 (symbol dial) by
// the constellation painting, lock 3 (keyhole) by a golden key the orrery
// only surrenders once the desk drawer's crank is fitted and turned.

export const KEYPAD_CODE = "742";
export const DIAL_ANSWER = ["MOON", "STAR", "SUN"];
export const DIAL_SYMBOLS = ["MOON", "STAR", "SUN", "WAVE", "KEY", "EYE"];

export const ITEMS = {
  crank: { name: "Brass crank", glyph: "⚙", blurb: "Fits the orrery's empty socket." },
  note: { name: "Moon note", glyph: "☾", blurb: "“First the moon, then the star that follows her home.”" },
  goldenKey: { name: "Golden key", glyph: "🗝", blurb: "Warm to the touch. The third lock is waiting." },
};

export function createGameState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    panel: null, // null | "keypad" | "dial" | "clock" | "painting" | "desk" | "orrery" | "books" | "window"
    message: "The vault door has three locks. Something in this room answers each one.",
    messageAt: 0,
    inventory: [],
    selected: null,
    keypadEntry: "",
    dials: ["WAVE", "EYE", "KEY"],
    locks: { keypad: false, dial: false, key: false },
    drawerOpen: false,
    crankFitted: false,
    orreryTurns: 0,
    keyRevealed: false,
    escaped: false,
    hintsUsed: 0,
    clicks: 0,
    shake: 0,
    glow: {},
    hover: null,
    focusIndex: -1,
    lastActionAt: performance.now(),
  };
}

export function locksOpen(state) {
  return [state.locks.keypad, state.locks.dial, state.locks.key].filter(Boolean).length;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function objectiveFor(state) {
  if (state.escaped) return "You are out. The vault keeps its secrets — you keep the dawn.";
  if (!state.locks.keypad) return "Lock 1 · Keypad — a three-digit code hides in plain sight.";
  if (!state.locks.dial) return "Lock 2 · Symbol dial — read the room the way its maker did.";
  if (!state.locks.key) {
    if (!hasItem(state, "crank")) return "Lock 3 · Keyhole — search the furniture for a way to earn the key.";
    if (!hasItem(state, "goldenKey")) return "Lock 3 · Keyhole — fit the crank and turn the little heavens.";
    return "Lock 3 · Keyhole — use the golden key on the door.";
  }
  return "All three locks are open. Push the door.";
}

const HINTS = [
  (s) => !s.locks.keypad
    ? "The clock stopped at a moment worth remembering: hour, then minutes."
    : null,
  (s) => !s.locks.dial
    ? "The painting is not decoration. Its three bright shapes are an order, left to right."
    : null,
  (s) => !hasItem(s, "crank")
    ? "Cartographers keep tools where they work. Try the desk drawer."
    : null,
  (s) => !hasItem(s, "goldenKey")
    ? "Fit the crank to the orrery and keep turning until the planets line up."
    : null,
  () => "Select the golden key in your inventory, then click the door's keyhole.",
];

export function nextHint(state) {
  for (const hint of HINTS) {
    const text = hint(state);
    if (text) return text;
  }
  return "Push the door and walk into the morning.";
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
  state.lastActionAt = performance.now();
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Screenshot states: real game states reached through the same rules, used
// only so the maker's screenshots show the room at its most complete.
export function applyShotState(state, shot) {
  if (shot === "cover" || shot === "keypad" || shot === "dial" || shot === "escaped") {
    giveItem(state, "crank");
    giveItem(state, "note");
    state.drawerOpen = true;
    state.locks.keypad = true;
    state.elapsed = 96;
    say(state, "First bolt drawn. The dial and the keyhole remain.");
  }
  if (shot === "keypad") {
    state.locks.keypad = false;
    state.panel = "keypad";
    state.keypadEntry = "74";
    say(state, "The keypad waits for three digits. The clock knows them.");
  }
  if (shot === "dial") {
    state.panel = "dial";
    state.dials = ["MOON", "STAR", "WAVE"];
    say(state, "Two dials match the painting. One still lies.");
  }
  if (shot === "escaped") {
    giveItem(state, "goldenKey");
    state.locks.dial = true;
    state.locks.key = true;
    state.crankFitted = true;
    state.orreryTurns = 3;
    state.keyRevealed = true;
    state.escaped = true;
    state.elapsed = 214;
    say(state, "Three locks, three answers. Dawn, at last.");
  }
  return state;
}
