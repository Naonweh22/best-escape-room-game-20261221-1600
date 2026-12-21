// Heads-up display, inventory bar and the close-up panels: the keypad you
// punch, the symbol dials you turn, and the examine views that make each
// clue readable. Panels sit over the room so the one-frame composition
// (door, locks, inventory) is never lost.

import { ITEMS, formatTime, locksOpen, objectiveFor } from "./state.js";
import { PALETTE, roundRect } from "./room-art.js";

function fillRound(ctx, x, y, w, h, r, color) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function text(ctx, value, x, y, size, color, align = "center", weight = "700", font = "Georgia, serif") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = "rgba(10,13,26,0.94)";
  ctx.fillRect(0, 0, 1280, 64);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 62, 1280, 2);
  text(ctx, "THE CARTOGRAPHER'S VAULT", 24, 24, 21, PALETTE.parchment, "left");
  text(ctx, objectiveFor(state), 24, 48, 14.5, "rgba(234,217,174,0.82)", "left", "400");
  // Lock pips.
  const open = locksOpen(state);
  for (let i = 0; i < 3; i++) {
    const x = 1006 + i * 44;
    ctx.beginPath(); ctx.arc(x, 26, 15, 0, Math.PI * 2);
    ctx.fillStyle = i < open ? "#2c6b4f" : "#232b47"; ctx.fill();
    ctx.strokeStyle = i < open ? "#57c98a" : PALETTE.brass;
    ctx.lineWidth = 2; ctx.stroke();
    text(ctx, i < open ? "✓" : "🔒", x, 27, i < open ? 16 : 12, PALETTE.parchment);
  }
  text(ctx, `LOCKS ${open}/3`, 1050, 52, 12, "rgba(234,217,174,0.85)");
  text(ctx, `⏱ ${formatTime(state.elapsed)}`, 1186, 26, 18, PALETTE.parchment);
  text(ctx, state.hintsUsed ? `hints ${state.hintsUsed}` : "H = hint", 1186, 52, 12, "rgba(234,217,174,0.75)");
}

export const INVENTORY_SLOTS = [0, 1, 2, 3].map((i) => ({
  x: 356 + i * 148, y: 726, w: 136, h: 62,
}));

export function drawInventory(ctx, state) {
  ctx.fillStyle = "rgba(10,13,26,0.96)";
  ctx.fillRect(0, 712, 1280, 88);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 712, 1280, 2);
  text(ctx, "INVENTORY", 118, 742, 16, PALETTE.parchment);
  text(ctx, "click an item, then its lock", 118, 768, 12.5, "rgba(234,217,174,0.7)", "center", "400");
  INVENTORY_SLOTS.forEach((slot, i) => {
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    fillRound(ctx, slot.x, slot.y, slot.w, slot.h, 10, selected ? "#3d3418" : "#171e36");
    ctx.strokeStyle = selected ? PALETTE.brassBright : "rgba(217,164,65,0.45)";
    ctx.lineWidth = selected ? 3 : 1.6;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    if (id) {
      text(ctx, ITEMS[id].glyph, slot.x + 30, slot.y + 31, 30, PALETTE.brassBright);
      text(ctx, ITEMS[id].name, slot.x + 82, slot.y + 24, 14.5, PALETTE.parchment);
      text(ctx, selected ? "selected" : "click to hold", slot.x + 82, slot.y + 45, 11.5,
        selected ? PALETTE.brassBright : "rgba(234,217,174,0.6)", "center", "400");
    } else {
      text(ctx, "· empty ·", slot.x + slot.w / 2, slot.y + 31, 13, "rgba(234,217,174,0.35)", "center", "400");
    }
  });
  // Hint and restart buttons.
  fillRound(ctx, 992, 726, 124, 62, 10, "#232b47");
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.6;
  roundRect(ctx, 992, 726, 124, 62, 10); ctx.stroke();
  text(ctx, "💡 HINT", 1054, 757, 16, PALETTE.parchment);
  fillRound(ctx, 1130, 726, 124, 62, 10, "#232b47");
  roundRect(ctx, 1130, 726, 124, 62, 10); ctx.stroke();
  text(ctx, "↺ RESTART", 1192, 757, 15, PALETTE.parchment);
}

export function drawMessage(ctx, state, t) {
  const age = t - state.messageAt;
  const alpha = age < 400 ? age / 400 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = Math.min(860, 44 + state.message.length * 8.4);
  fillRound(ctx, 640 - w / 2, 664, w, 40, 20, "rgba(10,13,26,0.88)");
  ctx.strokeStyle = "rgba(217,164,65,0.6)"; ctx.lineWidth = 1.5;
  roundRect(ctx, 640 - w / 2, 664, w, 40, 20); ctx.stroke();
  text(ctx, state.message, 640, 685, 16.5, PALETTE.parchment, "center", "400");
  ctx.restore();
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(5,7,16,0.62)";
  ctx.fillRect(0, 64, 1280, 648);
  fillRound(ctx, 340, 128, 600, 500, 18, "#171e36");
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5;
  roundRect(ctx, 340, 128, 600, 500, 18); ctx.stroke();
  text(ctx, title, 640, 168, 27, PALETTE.parchment);
  text(ctx, subtitle, 640, 200, 15.5, "rgba(234,217,174,0.8)", "center", "400");
  fillRound(ctx, 884, 142, 40, 40, 10, "#232b47");
  text(ctx, "✕", 904, 163, 19, PALETTE.parchment);
}

export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 3; c++) {
    const value = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"][r * 3 + c];
    KEYPAD_KEYS.push({ value, x: 512 + c * 92, y: 300 + r * 76, w: 80, h: 64 });
  }
}

export function drawKeypadPanel(ctx, state) {
  panelShell(ctx, "LOCK 1 · KEYPAD", "Three digits. The room remembers the moment it was locked.");
  fillRound(ctx, 500, 228, 280, 54, 10, "#0d1120");
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  roundRect(ctx, 500, 228, 280, 54, 10); ctx.stroke();
  const shown = (state.keypadEntry + "···").slice(0, 3).split("").join("  ");
  text(ctx, shown, 640, 256, 34, PALETTE.brassBright, "center", "700", "ui-monospace, monospace");
  for (const key of KEYPAD_KEYS) {
    fillRound(ctx, key.x, key.y, key.w, key.h, 12, "#232b47");
    ctx.strokeStyle = "rgba(217,164,65,0.55)"; ctx.lineWidth = 1.6;
    roundRect(ctx, key.x, key.y, key.w, key.h, 12); ctx.stroke();
    text(ctx, key.value, key.x + key.w / 2, key.y + key.h / 2 + 1, 26, PALETTE.parchment);
  }
  text(ctx, "type digits on your keyboard, or click · Esc closes", 640, 612, 13.5, "rgba(234,217,174,0.65)", "center", "400");
}

export const DIAL_WHEELS = [0, 1, 2].map((i) => ({ x: 470 + i * 170, y: 372, r: 72 }));

const GLYPHS = { MOON: "☾", STAR: "★", SUN: "☀", WAVE: "≈", KEY: "🗝", EYE: "◉" };

export function drawDialPanel(ctx, state) {
  panelShell(ctx, "LOCK 2 · SYMBOL DIAL", "Three wheels. Click a wheel to turn it — the painting knows the order.");
  DIAL_WHEELS.forEach((wheel, i) => {
    const symbol = state.dials[i];
    ctx.beginPath(); ctx.arc(wheel.x, wheel.y, wheel.r, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(wheel.x - 20, wheel.y - 24, 8, wheel.x, wheel.y, wheel.r);
    grad.addColorStop(0, "#39415f");
    grad.addColorStop(1, "#1c2238");
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(wheel.x + Math.cos(a) * (wheel.r - 10), wheel.y + Math.sin(a) * (wheel.r - 10));
      ctx.lineTo(wheel.x + Math.cos(a) * wheel.r, wheel.y + Math.sin(a) * wheel.r);
      ctx.strokeStyle = "rgba(217,164,65,0.7)"; ctx.lineWidth = 3; ctx.stroke();
    }
    text(ctx, GLYPHS[symbol], wheel.x, wheel.y - 8, 54, PALETTE.brassBright);
    text(ctx, symbol, wheel.x, wheel.y + 38, 17, PALETTE.parchment);
    text(ctx, "▲ click to turn", wheel.x, wheel.y + wheel.r + 26, 13, "rgba(234,217,174,0.65)", "center", "400");
  });
  text(ctx, "☾  ★  ☀   —   as painted, left to right", 640, 584, 17, "rgba(234,217,174,0.85)");
}

const EXAMINE = {
  clock: {
    title: "THE STOPPED CLOCK",
    lines: [
      "Its hands have not moved since the vault was sealed.",
      "Hour hand just past seven. Minute hand on forty-two.",
      "",
      "7 : 42",
      "",
      "A time like that begs to be typed somewhere.",
    ],
  },
  painting: {
    title: "“THE ORDER OF SKY”",
    lines: [
      "A crescent moon leads. An eight-point star follows.",
      "The sun brings up the rear, over a quiet sea.",
      "",
      "☾   ★   ☀",
      "",
      "Left to right, the way you would read a chart.",
    ],
  },
  books: {
    title: "ATLASES OF NOWHERE",
    lines: [
      "Charts of coasts that moved, harbours that sank,",
      "and one slim volume: “On Locking What You Love.”",
      "",
      "A pencilled margin note: “Clues belong in plain sight.",
      "Only cowards hide them in drawers.”",
    ],
  },
  window: {
    title: "THE WINDOW",
    lines: [
      "Bars, then night, then a harbour far below.",
      "The moon is doing her rounds without you.",
      "",
      "The door is the way out. It always was.",
    ],
  },
  desk: {
    title: "THE DESK DRAWER",
    lines: [
      "Inside: a brass crank, and a note in a careful hand.",
      "",
      "“First the moon, then the star that follows her home.",
      "Turn the little heavens and they will pay you in gold.”",
      "",
      "Taken: brass crank · moon note",
    ],
  },
  orrery: {
    title: "THE ORRERY",
    lines: [
      "Three brass planets on three rings, frozen mid-orbit.",
      "A square socket waits where a crank should be.",
      "",
      "Click the orrery with the crank held to fit it,",
      "then keep clicking to turn the heavens into line.",
    ],
  },
};

export function drawExaminePanel(ctx, state) {
  const page = EXAMINE[state.panel];
  if (!page) return;
  panelShell(ctx, page.title, "Examine — click anywhere or press Esc to step back.");
  fillRound(ctx, 410, 238, 460, 330, 8, PALETTE.parchment);
  ctx.strokeStyle = "#b99b5e"; ctx.lineWidth = 2;
  roundRect(ctx, 410, 238, 460, 330, 8); ctx.stroke();
  page.lines.forEach((line, i) => {
    const big = line.includes(":") && line.length < 10 || line.includes("☾");
    text(ctx, line, 640, 292 + i * 42, big ? 34 : 18.5, PALETTE.ink, "center", big ? "700" : "400");
  });
}

export function drawEscapedBanner(ctx, state) {
  const stars = state.hintsUsed === 0 ? "★★★" : state.hintsUsed <= 2 ? "★★☆" : "★☆☆";
  fillRound(ctx, 330, 150, 620, 210, 18, "rgba(23,30,54,0.94)");
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 2.5;
  roundRect(ctx, 330, 150, 620, 210, 18); ctx.stroke();
  text(ctx, "YOU ESCAPED THE VAULT", 640, 196, 34, PALETTE.parchment);
  text(ctx, stars, 640, 240, 34, PALETTE.brassBright);
  text(ctx, `Time ${formatTime(state.elapsed)} · ${state.clicks} clicks · ${state.hintsUsed} hints`, 640, 282, 18, "rgba(234,217,174,0.9)", "center", "400");
  text(ctx, "Click RESTART to be locked in again.", 640, 322, 15, "rgba(234,217,174,0.7)", "center", "400");
}
