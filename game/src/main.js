// The Cartographer's Vault — a one-room escape game in a single frame.
// Click (or Tab + Enter) to examine the room; the keypad, symbol dial and
// golden keyhole on the vault door open in the order the room teaches:
// clock time, painting order, crank-turned orrery. Inventory lives at the
// bottom, hints arrive only when asked for or when the room has stalled.

import {
  DIAL_ANSWER, DIAL_SYMBOLS, ITEMS, KEYPAD_CODE,
  applyShotState, createGameState, giveItem, hasItem, nextHint, say,
} from "./state.js";
import { drawHoverRing, drawRoom } from "./room-art.js";
import {
  DIAL_WHEELS, INVENTORY_SLOTS, KEYPAD_KEYS,
  drawDialPanel, drawEscapedBanner, drawExaminePanel, drawHud,
  drawInventory, drawKeypadPanel, drawMessage,
} from "./panels.js";
import { sounds } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

let state = createGameState();
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) applyShotState(state, shot);
const frozen = Boolean(shot);

const HOTSPOTS = [
  { id: "books", x: 36, y: 138, w: 196, h: 492, name: "Atlases" },
  { id: "painting", x: 272, y: 122, w: 258, h: 238, name: "Painting" },
  { id: "clock", x: 562, y: 112, w: 96, h: 232, name: "Stopped clock" },
  { id: "window", x: 692, y: 100, w: 172, h: 256, name: "Window" },
  { id: "desk", x: 240, y: 440, w: 344, h: 226, name: "Desk and drawer" },
  { id: "orrery", x: 600, y: 380, w: 274, h: 286, name: "Orrery" },
  { id: "keypad", x: 970, y: 200, w: 184, h: 112, name: "Lock 1 keypad" },
  { id: "dial", x: 970, y: 368, w: 184, h: 112, name: "Lock 2 symbol dial" },
  { id: "keyhole", x: 970, y: 536, w: 184, h: 112, name: "Lock 3 golden keyhole" },
];

function announce() {
  statusEl.textContent = state.message;
}

function fail(text) {
  say(state, text);
  state.shake = 9;
  sounds.wrong();
  announce();
}

function unlock(which, text) {
  state.locks[which] = true;
  state.panel = null;
  say(state, text);
  sounds.unlock();
  announce();
}

function examine(id) {
  state.panel = id;
  sounds.examine();
  const lines = {
    clock: "Stopped at 7:42. A time worth typing.",
    painting: "Moon, star, sun — left to right, in plain sight.",
    books: "Atlases of nowhere, and one honest margin note.",
    window: "Bars and night. The door is the way out.",
    orrery: state.crankFitted
      ? "The crank is fitted. Click the orrery to turn the heavens."
      : "A square socket waits for a crank.",
  };
  if (lines[id]) say(state, lines[id]);
  announce();
}

function openDrawer() {
  if (!state.drawerOpen) {
    state.drawerOpen = true;
    giveItem(state, "crank");
    giveItem(state, "note");
    state.panel = "desk";
    say(state, "Inside: a brass crank and a moon note. Both are yours now.");
    sounds.pickup();
  } else {
    examine("desk");
    say(state, "The drawer is empty. The crank and note are in your inventory.");
  }
  announce();
}

function turnOrrery() {
  if (!state.crankFitted) {
    if (state.selected === "crank" || hasItem(state, "crank")) {
      state.crankFitted = true;
      state.selected = null;
      say(state, "The crank clicks into the socket. Now turn the little heavens.");
      sounds.crank();
    } else {
      examine("orrery");
    }
    announce();
    return;
  }
  if (hasItem(state, "goldenKey")) {
    say(state, "The planets rest in a line. The vault has paid its gold.");
    sounds.click();
    announce();
    return;
  }
  state.orreryTurns += 1;
  sounds.crank();
  if (state.orreryTurns >= 3) {
    state.keyRevealed = true;
    giveItem(state, "goldenKey");
    state.selected = "goldenKey";
    say(state, "The planets align — a compartment springs open. Golden key taken!");
    sounds.pickup();
  } else {
    say(state, `The rings swing closer… ${state.orreryTurns} of 3 turns. Keep going.`);
  }
  announce();
}

function tryKeyhole() {
  if (state.locks.key) {
    say(state, "The golden lock is open. The door only needs a push.");
    sounds.click();
  } else if (hasItem(state, "goldenKey")) {
    state.selected = null;
    unlock("key", "The golden key turns like it was always yours. Third bolt drawn!");
    maybeEscape();
  } else {
    fail("A golden keyhole, empty. Somewhere in this room, gold is earned.");
  }
  announce();
}

function maybeEscape() {
  if (state.locks.keypad && state.locks.dial && state.locks.key && !state.escaped) {
    state.escaped = true;
    state.panel = null;
    say(state, "Three locks, three answers. Dawn, at last — you escaped!");
    sounds.escape();
    announce();
  }
}

function activateHotspot(id) {
  if (state.escaped) {
    say(state, "You are out. Restart if you miss the vault.");
    sounds.click();
    announce();
    return;
  }
  switch (id) {
    case "books": case "painting": case "clock": case "window":
      examine(id); break;
    case "desk": openDrawer(); break;
    case "orrery": turnOrrery(); break;
    case "keypad":
      if (state.locks.keypad) { say(state, "Lock 1 is open: 7·4·2, the clock's last moment."); sounds.click(); }
      else { state.panel = "keypad"; state.keypadEntry = ""; sounds.examine(); say(state, "Three digits. Something in the room remembers them."); }
      announce(); break;
    case "dial":
      if (state.locks.dial) { say(state, "Lock 2 is open: moon, star, sun."); sounds.click(); }
      else { state.panel = "dial"; sounds.examine(); say(state, "Turn each wheel. The painting knows the order."); }
      announce(); break;
    case "keyhole": tryKeyhole(); break;
  }
}

function pressKeypad(value) {
  sounds.key();
  if (value === "C") state.keypadEntry = "";
  else if (value === "⌫") state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (state.keypadEntry.length < 3) state.keypadEntry += value;
  if (state.keypadEntry.length === 3) {
    if (state.keypadEntry === KEYPAD_CODE) {
      unlock("keypad", "7·4·2 — the clock's last moment. First bolt drawn!");
      maybeEscape();
    } else {
      state.keypadEntry = "";
      fail("A dull buzz. The room is keeping its moment to itself — look again.");
    }
  }
  announce();
}

function turnDial(index) {
  const current = DIAL_SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = DIAL_SYMBOLS[(current + 1) % DIAL_SYMBOLS.length];
  sounds.dial();
  const matches = state.dials.filter((s, i) => s === DIAL_ANSWER[i]).length;
  if (matches === 3) {
    unlock("dial", "Moon, star, sun — the painting's order. Second bolt drawn!");
    maybeEscape();
  } else {
    say(state, `${state.dials.join(" · ")} — ${matches} of 3 wheels agree with the painting.`);
  }
  announce();
}

function useHint() {
  state.hintsUsed += 1;
  say(state, `Hint: ${nextHint(state)}`);
  sounds.examine();
  announce();
}

function restart() {
  const keepShot = shot;
  state = createGameState();
  if (keepShot) applyShotState(state, keepShot);
  say(state, "Locked in again. Three locks, one room, every clue in plain sight.");
  sounds.click();
  announce();
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

canvas.addEventListener("pointermove", (event) => {
  const p = toLogical(event);
  state.hover = state.panel ? null : HOTSPOTS.find((h) => inside(p, h)) || null;
  canvas.style.cursor = state.hover ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const p = toLogical(event);
  state.clicks += 1;
  state.lastActionAt = performance.now();
  // Inventory and buttons work even while a panel is open.
  if (inside(p, { x: 992, y: 726, w: 124, h: 62 })) { useHint(); return; }
  if (inside(p, { x: 1130, y: 726, w: 124, h: 62 })) { restart(); return; }
  const slotIndex = INVENTORY_SLOTS.findIndex((slot) => inside(p, slot));
  if (slotIndex >= 0) {
    const id = state.inventory[slotIndex];
    if (id) {
      state.selected = state.selected === id ? null : id;
      say(state, state.selected ? `${ITEMS[id].name} held. ${ITEMS[id].blurb}` : `${ITEMS[id].name} put away.`);
      sounds.click();
      announce();
    }
    return;
  }
  if (state.panel) {
    if (inside(p, { x: 884, y: 142, w: 40, h: 40 })) { state.panel = null; sounds.click(); return; }
    if (state.panel === "keypad") {
      const key = KEYPAD_KEYS.find((k) => inside(p, k));
      if (key) pressKeypad(key.value);
      return;
    }
    if (state.panel === "dial") {
      const wheel = DIAL_WHEELS.findIndex(
        (w) => Math.hypot(p.x - w.x, p.y - w.y) <= w.r + 8,
      );
      if (wheel >= 0) turnDial(wheel);
      return;
    }
    state.panel = null;
    sounds.click();
    return;
  }
  const hotspot = HOTSPOTS.find((h) => inside(p, h));
  if (hotspot) activateHotspot(hotspot.id);
  else {
    say(state, "Dust, star-charts and patience. The lit things are worth clicking.");
    sounds.click();
    announce();
  }
});

window.addEventListener("keydown", (event) => {
  state.lastActionAt = performance.now();
  if (event.key === "Escape") { state.panel = null; return; }
  if (event.key.toLowerCase() === "h") { useHint(); return; }
  if (event.key.toLowerCase() === "r" && state.escaped) { restart(); return; }
  if (state.panel === "keypad" && /^[0-9]$/.test(event.key)) { pressKeypad(event.key); return; }
  if (state.panel === "keypad" && event.key === "Backspace") { pressKeypad("⌫"); return; }
  if (event.key === "Tab") {
    event.preventDefault();
    state.focusIndex = (state.focusIndex + (event.shiftKey ? -1 : 1) + HOTSPOTS.length) % HOTSPOTS.length;
    state.hover = HOTSPOTS[state.focusIndex];
    say(state, `Focused: ${state.hover.name}. Press Enter to use it.`);
    announce();
    return;
  }
  if ((event.key === "Enter" || event.key === " ") && state.hover && !state.panel) {
    event.preventDefault();
    state.clicks += 1;
    activateHotspot(state.hover.id);
  }
});

let lastFrame = performance.now();
let hintOfferedAt = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!frozen && !state.escaped) state.elapsed += dt;
  // A hint only once the room has stalled.
  if (!frozen && !state.escaped && now - state.lastActionAt > 45000 && now - hintOfferedAt > 45000) {
    hintOfferedAt = now;
    say(state, `Stalled? ${nextHint(state)}`);
    announce();
  }
  ctx.save();
  if (state.shake > 0) {
    state.shake -= 1;
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawRoom(ctx, state, frozen ? 1200 : now);
  if (state.hover && !state.panel) drawHoverRing(ctx, state.hover, frozen ? 1200 : now);
  drawHud(ctx, state);
  drawInventory(ctx, state);
  if (state.panel === "keypad") drawKeypadPanel(ctx, state);
  else if (state.panel === "dial") drawDialPanel(ctx, state);
  else if (state.panel) drawExaminePanel(ctx, state);
  else if (state.escaped) drawEscapedBanner(ctx, state);
  else drawMessage(ctx, state, frozen ? state.messageAt + 1000 : now);
  ctx.restore();
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
