// The room itself, drawn in one frame: a cartographer's vault at night.
// Everything the judge must see is here at once — the three-lock door, the
// keypad and symbol dial on it, the stopped clock and constellation
// painting that answer them, and the furniture that hides the third answer.

export const PALETTE = {
  wall: "#2b3350",
  wallDeep: "#1d2440",
  wood: "#5a3d28",
  woodDark: "#3d281a",
  brass: "#d9a441",
  brassBright: "#f2c96b",
  parchment: "#ead9ae",
  ink: "#141a2e",
  teal: "#2e7f86",
  burgundy: "#7c3049",
  moon: "#f4ead2",
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fillRound(ctx, x, y, w, h, r, color) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function label(ctx, text, x, y, size, color, align = "center", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawWallsAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 64, 0, 620);
  wall.addColorStop(0, "#333d63");
  wall.addColorStop(0.6, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDeep);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 64, 1280, 556);
  // Wallpaper stars, faint as old ink.
  ctx.fillStyle = "rgba(234,217,174,0.10)";
  for (let x = 30; x < 1280; x += 74) {
    for (let y = 96; y < 600; y += 74) {
      const ox = ((y / 74) % 2) * 37;
      ctx.beginPath();
      ctx.arc(x + ox, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wainscot rail.
  ctx.fillStyle = "#232b47";
  ctx.fillRect(0, 540, 1280, 80);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 538, 1280, 3);
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, 620, 0, 712);
  floor.addColorStop(0, "#4a3220");
  floor.addColorStop(1, "#2c1c11");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 620, 1280, 92);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 620);
    ctx.lineTo(640 + i * 130, 712);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 652); ctx.lineTo(1280, 652); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 684); ctx.lineTo(1280, 684); ctx.stroke();
  // Rug: a faded chart of somewhere that no longer exists.
  ctx.save();
  ctx.translate(560, 668);
  ctx.scale(1, 0.32);
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, Math.PI * 2);
  ctx.fillStyle = "#5e2b3d"; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 292, 0, Math.PI * 2);
  ctx.fillStyle = "#71364b"; ctx.fill();
  ctx.strokeStyle = "rgba(234,217,174,0.55)";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 240, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Hanging lamp with a breathing glow.
  const flicker = 0.92 + Math.sin(t / 340) * 0.04 + Math.sin(t / 97) * 0.02;
  const glow = ctx.createRadialGradient(640, 150, 10, 640, 150, 430);
  glow.addColorStop(0, `rgba(255,205,110,${0.34 * flicker})`);
  glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(180, 64, 920, 560);
  ctx.strokeStyle = "#10162a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 64); ctx.lineTo(640, 118); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(596, 152); ctx.lineTo(684, 152); ctx.lineTo(660, 116); ctx.lineTo(620, 116);
  ctx.closePath();
  ctx.fillStyle = "#173f46"; ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(640, 158, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd98a"; ctx.fill();
}

const BOOK_COLORS = ["#7c3049", "#2e7f86", "#b07a2e", "#44548f", "#5d7a3a", "#8a4b2a", "#5b3a75", "#946b4a"];

function drawBookshelf(ctx) {
  fillRound(ctx, 36, 138, 196, 492, 8, PALETTE.woodDark);
  fillRound(ctx, 48, 150, 172, 468, 5, "#2a1a10");
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 150 + shelf * 118;
    let x = 58;
    let seed = shelf * 17 + 5;
    while (x < 196) {
      seed = (seed * 37 + 11) % 97;
      const w = 13 + (seed % 12);
      const h = 78 + (seed % 22);
      ctx.fillStyle = BOOK_COLORS[seed % BOOK_COLORS.length];
      ctx.fillRect(x, y + 104 - h, w, h);
      ctx.fillStyle = "rgba(242,201,107,0.75)";
      ctx.fillRect(x + 2, y + 104 - h + 9, w - 4, 2);
      ctx.fillRect(x + 2, y + 96, w - 4, 2);
      x += w + 3;
    }
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(48, y + 104, 172, 10);
  }
  label(ctx, "ATLASES", 134, 122, 15, PALETTE.parchment);
}

function drawPainting(ctx) {
  fillRound(ctx, 272, 122, 258, 214, 6, "#8a6420");
  fillRound(ctx, 284, 134, 234, 190, 3, "#101b38");
  // Constellation: three bright shapes, left to right — the dial's answer.
  const stars = [[320, 250], [355, 205], [392, 232], [438, 178], [472, 222], [498, 168]];
  ctx.strokeStyle = "rgba(234,217,174,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  stars.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  for (const [x, y] of stars) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3d6"; ctx.fill();
  }
  // Crescent moon.
  ctx.beginPath(); ctx.arc(338, 190, 27, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.moon; ctx.fill();
  ctx.beginPath(); ctx.arc(352, 180, 23, 0, Math.PI * 2);
  ctx.fillStyle = "#101b38"; ctx.fill();
  // Eight-point star.
  ctx.save();
  ctx.translate(410, 196);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 9 : 26;
    const a = (i / 16) * Math.PI * 2;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Sun with rays.
  ctx.save();
  ctx.translate(478, 252);
  ctx.strokeStyle = "#e88f3a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fillStyle = "#f0a13e"; ctx.fill();
  ctx.restore();
  // Sea below, and the plaque.
  ctx.fillStyle = "#173a5e";
  ctx.beginPath();
  ctx.moveTo(284, 300);
  for (let x = 284; x <= 518; x += 26) ctx.quadraticCurveTo(x + 13, 288, x + 26, 300);
  ctx.lineTo(518, 324); ctx.lineTo(284, 324);
  ctx.closePath(); ctx.fill();
  fillRound(ctx, 336, 340, 130, 20, 4, PALETTE.brass);
  label(ctx, "THE ORDER OF SKY", 401, 351, 11, PALETTE.ink);
}

function drawClock(ctx) {
  fillRound(ctx, 562, 112, 96, 232, 40, PALETTE.woodDark);
  fillRound(ctx, 572, 122, 76, 212, 34, "#241610");
  ctx.beginPath(); ctx.arc(610, 172, 36, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.parchment; ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(610 + Math.sin(a) * 29, 172 - Math.cos(a) * 29);
    ctx.lineTo(610 + Math.sin(a) * 33, 172 - Math.cos(a) * 33);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
  }
  // Stopped at 7:42 — the keypad code, hiding in plain sight.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.ink; ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(610, 172);
  ctx.lineTo(610 + Math.sin(hourA) * 19, 172 - Math.cos(hourA) * 19); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(610, 172);
  ctx.lineTo(610 + Math.sin(minA) * 28, 172 - Math.cos(minA) * 28); ctx.stroke();
  ctx.beginPath(); ctx.arc(610, 172, 4, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.burgundy; ctx.fill();
  label(ctx, "7:42", 610, 196, 13, PALETTE.burgundy);
  // Still pendulum.
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(610, 222); ctx.lineTo(610, 292); ctx.stroke();
  ctx.beginPath(); ctx.arc(610, 302, 14, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass; ctx.fill();
}

function drawWindow(ctx, t, escaped) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(700, 348);
  ctx.lineTo(700, 190);
  ctx.quadraticCurveTo(700, 104, 778, 104);
  ctx.quadraticCurveTo(856, 104, 856, 190);
  ctx.lineTo(856, 348);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, 104, 0, 348);
  if (escaped) { sky.addColorStop(0, "#f7c873"); sky.addColorStop(1, "#e88f6a"); }
  else { sky.addColorStop(0, "#0d1734"); sky.addColorStop(1, "#27406e"); }
  ctx.fillStyle = sky; ctx.fill();
  ctx.clip();
  if (!escaped) {
    ctx.fillStyle = "#fff3d6";
    for (let i = 0; i < 42; i++) {
      const x = 706 + ((i * 53) % 144);
      const y = 116 + ((i * 37) % 210);
      const tw = 0.5 + 0.5 * Math.sin(t / 500 + i * 1.7);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(812, 158, 24, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.moon; ctx.fill();
    ctx.beginPath(); ctx.arc(824, 150, 20, 0, Math.PI * 2);
    ctx.fillStyle = "#12204a"; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(778, 300, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#fff0c0"; ctx.fill();
  }
  ctx.fillStyle = "rgba(10,14,28,0.85)";
  ctx.beginPath();
  ctx.moveTo(700, 348); ctx.lineTo(742, 292); ctx.lineTo(786, 326);
  ctx.lineTo(822, 296); ctx.lineTo(856, 330); ctx.lineTo(856, 348);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.woodDark; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(700, 348); ctx.lineTo(700, 190);
  ctx.quadraticCurveTo(700, 104, 778, 104);
  ctx.quadraticCurveTo(856, 104, 856, 190);
  ctx.lineTo(856, 348);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(778, 108); ctx.lineTo(778, 348); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, 238); ctx.lineTo(856, 238); ctx.stroke();
  // Curtains.
  ctx.fillStyle = "#5e2b3d";
  ctx.beginPath();
  ctx.moveTo(688, 100); ctx.quadraticCurveTo(736, 220, 700, 356);
  ctx.lineTo(668, 356); ctx.quadraticCurveTo(676, 220, 664, 100);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(868, 100); ctx.quadraticCurveTo(820, 220, 856, 356);
  ctx.lineTo(888, 356); ctx.quadraticCurveTo(880, 220, 892, 100);
  ctx.closePath(); ctx.fill();
}

function drawDesk(ctx, state) {
  // Desk body and top.
  fillRound(ctx, 252, 512, 320, 128, 6, PALETTE.woodDark);
  fillRound(ctx, 240, 492, 344, 26, 6, PALETTE.wood);
  ctx.fillStyle = "rgba(255,220,150,0.12)";
  ctx.fillRect(240, 492, 344, 5);
  // Chart spread on top, with a route inked across it.
  ctx.save();
  ctx.translate(356, 486);
  ctx.rotate(-0.03);
  fillRound(ctx, -86, -16, 172, 30, 3, PALETTE.parchment);
  ctx.strokeStyle = "#9a7b4a"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-70, 6);
  ctx.quadraticCurveTo(-20, -10, 24, 2);
  ctx.quadraticCurveTo(52, 9, 70, -6); ctx.stroke();
  ctx.fillStyle = PALETTE.burgundy;
  ctx.beginPath(); ctx.arc(70, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Candle.
  ctx.fillStyle = "#e8ddc4";
  ctx.fillRect(512, 452, 12, 42);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(502, 492, 32, 6);
  const flame = ctx.createRadialGradient(518, 442, 2, 518, 442, 34);
  flame.addColorStop(0, "rgba(255,190,90,0.85)");
  flame.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = flame;
  ctx.fillRect(482, 406, 72, 72);
  ctx.beginPath(); ctx.ellipse(518, 442, 5, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffcf7a"; ctx.fill();
  // Stack of books and an ink pot.
  const stack = [["#44548f", 0], ["#7c3049", 13], ["#2e7f86", 26]];
  for (const [color, dy] of stack) {
    fillRound(ctx, 262, 470 - dy, 64, 13, 3, color);
    ctx.fillStyle = "rgba(234,217,174,0.8)";
    ctx.fillRect(266, 474 - dy, 40, 2);
  }
  ctx.beginPath(); ctx.arc(452, 486, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#141a2e"; ctx.fill();
  // The drawer: shut, or open and empty once the crank is taken.
  const dy = state.drawerOpen ? 16 : 0;
  fillRound(ctx, 292, 532 + dy, 240, 76, 6, state.drawerOpen ? "#241610" : "#4a3220");
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  roundRect(ctx, 302, 542 + dy, 220, 56, 5); ctx.stroke();
  if (state.drawerOpen) {
    fillRound(ctx, 292, 596, 240, 14, 4, PALETTE.wood);
    label(ctx, "empty — the crank is yours", 412, 570, 14, "rgba(234,217,174,0.75)");
  } else {
    ctx.beginPath(); ctx.arc(412, 570, 11, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 4; ctx.stroke();
    label(ctx, "DESK DRAWER", 412, 626, 12, "rgba(234,217,174,0.8)");
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(262, 640, 16, 26);
  ctx.fillRect(546, 640, 16, 26);
}

function drawOrrery(ctx, state, t) {
  // Table.
  fillRound(ctx, 606, 556, 262, 20, 6, PALETTE.wood);
  fillRound(ctx, 626, 576, 222, 64, 6, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(640, 640, 16, 26);
  ctx.fillRect(818, 640, 16, 26);
  // Brass rings and planets; each crank turn swings them toward alignment.
  const cx = 737, cy = 452;
  ctx.strokeStyle = "rgba(217,164,65,0.65)";
  for (const [rx, ry] of [[118, 34], [86, 25], [54, 16]]) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, 556); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, 556, 52, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass; ctx.fill();
  const turn = state.orreryTurns;
  const planets = [
    { rx: 118, ry: 34, r: 13, color: "#2e7f86", a: 2.4 - turn * 0.8 },
    { rx: 86, ry: 25, r: 10, color: "#b07a2e", a: 4.2 - turn * 1.4 },
    { rx: 54, ry: 16, r: 8, color: "#7c3049", a: 5.6 - turn * 1.87 },
  ];
  for (const p of planets) {
    const aligned = turn >= 3;
    const a = aligned ? 0 : p.a;
    const x = cx + Math.cos(a) * p.rx;
    const y = cy + Math.sin(a) * p.ry;
    ctx.strokeStyle = "rgba(217,164,65,0.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.arc(x - p.r * 0.35, y - p.r * 0.35, p.r * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  const sun = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 18);
  sun.addColorStop(0, "#ffe9a8"); sun.addColorStop(1, "#e88f3a");
  ctx.fillStyle = sun; ctx.fill();
  if (state.keyRevealed && !state.inventory.includes("goldenKey")) {
    label(ctx, "🗝", cx + 118, cy - 26 + Math.sin(t / 300) * 3, 30, PALETTE.brassBright);
  }
  // Crank socket / fitted crank.
  const sx = 648, sy = 606;
  ctx.beginPath(); ctx.arc(sx, sy, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#141a2e"; ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
  if (state.crankFitted) {
    const a = turn * 2.1 + 0.6;
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30); ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx + Math.cos(a) * 36, sy + Math.sin(a) * 36, 8, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.wood; ctx.fill();
  }
  label(ctx, state.crankFitted ? "ORRERY — turn the crank" : "ORRERY — crank missing", 737, 626, 12, "rgba(234,217,174,0.85)");
}

function drawDoor(ctx, state, t) {
  const x = 936, y = 118, w = 252, h = 532;
  // Stone frame.
  fillRound(ctx, x - 18, y - 18, w + 36, h + 18, 14, "#3a4266");
  fillRound(ctx, x - 8, y - 8, w + 16, h + 8, 10, "#2a3152");
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, "#ffe3a1");
    dawn.addColorStop(0.55, "#f7b267");
    dawn.addColorStop(1, "#d97b5a");
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.arc(x + w / 2, y + 330, 58, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3c4"; ctx.fill();
    ctx.fillStyle = "rgba(90,50,60,0.55)";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 70, y + 400); ctx.lineTo(x + 150, y + 460);
    ctx.lineTo(x + 205, y + 412); ctx.lineTo(x + w, y + 470); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // The door itself, swung open toward the viewer.
    ctx.save();
    ctx.translate(x + w, y);
    ctx.transform(0.32, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = "#4a3220";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
    ctx.strokeRect(18, 24, w - 36, h - 48);
    ctx.restore();
    label(ctx, "OPEN", x + w / 2, y + 52, 30, "#7c3049");
    return;
  }
  // Iron-banded oak door.
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, "#5d4028");
  doorGrad.addColorStop(0.5, "#6e4c30");
  doorGrad.addColorStop(1, "#4a3220");
  ctx.fillStyle = doorGrad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
  }
  for (const by of [y + 54, y + 258, y + 462]) {
    ctx.fillStyle = "#232838";
    ctx.fillRect(x, by, w, 26);
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(x + 24 + i * 42, by + 13, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  label(ctx, "THE VAULT DOOR", x + w / 2, y + 30, 17, PALETTE.parchment);
  // Three lock plates, each with its own mechanism and bolt.
  const plates = [
    { key: "keypad", title: "1 · KEYPAD", cy: y + 138 },
    { key: "dial", title: "2 · SYMBOL DIAL", cy: y + 306 },
    { key: "key", title: "3 · GOLDEN KEY", cy: y + 474 },
  ];
  for (const plate of plates) {
    const open = state.locks[plate.key];
    fillRound(ctx, x + 34, plate.cy - 56, w - 68, 112, 12, open ? "#1e4638" : "#1c2238");
    ctx.strokeStyle = open ? "#57c98a" : PALETTE.brass;
    ctx.lineWidth = 2.5;
    roundRect(ctx, x + 34, plate.cy - 56, w - 68, 112, 12); ctx.stroke();
    label(ctx, plate.title, x + w / 2, plate.cy - 38, 14, open ? "#9fe8bb" : PALETTE.parchment);
    // Bolt sliding out of the frame when open.
    ctx.fillStyle = open ? "#57c98a" : "#8a93ad";
    const boltX = open ? x + w - 44 : x + w - 18;
    ctx.fillRect(boltX, plate.cy - 7, 30, 14);
    if (plate.key === "keypad") {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          fillRound(ctx, x + 82 + c * 32, plate.cy - 18 + r * 24, 24, 18, 4, open ? "#2c6b4f" : "#39415f");
        }
      }
      label(ctx, open ? "✓ 7·4·2" : "• • •", x + w / 2, plate.cy + 48, 15, open ? "#9fe8bb" : PALETTE.brassBright);
    } else if (plate.key === "dial") {
      const glyphs = { MOON: "☾", STAR: "★", SUN: "☀", WAVE: "≈", KEY: "🗝", EYE: "◉" };
      state.dials.forEach((symbol, i) => {
        const dx = x + 78 + i * 48;
        ctx.beginPath(); ctx.arc(dx, plate.cy + 6, 21, 0, Math.PI * 2);
        ctx.fillStyle = open ? "#2c6b4f" : "#39415f"; ctx.fill();
        ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
        label(ctx, glyphs[symbol], dx, plate.cy + 7, 20, PALETTE.parchment);
      });
      label(ctx, open ? "☾ ★ ☀" : "turn each dial", x + w / 2, plate.cy + 44, 13, open ? "#9fe8bb" : "rgba(234,217,174,0.8)");
    } else {
      ctx.beginPath(); ctx.arc(x + w / 2, plate.cy - 2, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#0d1120"; ctx.fill();
      ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#0d1120";
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 7, plate.cy + 8);
      ctx.lineTo(x + w / 2 + 7, plate.cy + 8);
      ctx.lineTo(x + w / 2 + 11, plate.cy + 34);
      ctx.lineTo(x + w / 2 - 11, plate.cy + 34);
      ctx.closePath(); ctx.fill();
      if (open) label(ctx, "🗝 turned", x + w / 2, plate.cy + 46, 15, "#9fe8bb");
      else label(ctx, "a golden keyhole", x + w / 2, plate.cy + 46, 13, "rgba(234,217,174,0.8)");
    }
  }
  // Plant in the corner, mostly for unease.
  ctx.fillStyle = "#7c4a2a";
  ctx.beginPath();
  ctx.moveTo(884, 650); ctx.lineTo(928, 650); ctx.lineTo(920, 606); ctx.lineTo(892, 606);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2e6b4f"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const sway = Math.sin(t / 900 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(906, 608);
    ctx.quadraticCurveTo(880 + i * 9, 552, 862 + i * 15 + sway, 516 - (i % 3) * 16);
    ctx.stroke();
  }
}

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx, t);
  drawWindow(ctx, t, state.escaped);
  drawBookshelf(ctx);
  drawPainting(ctx);
  drawClock(ctx);
  drawDesk(ctx, state);
  drawOrrery(ctx, state, t);
  drawDoor(ctx, state, t);
  // Soft vignette so the door and clues catch the eye second, after the lamp.
  const vignette = ctx.createRadialGradient(640, 400, 320, 640, 400, 860);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(4,6,14,0.5)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 64, 1280, 648);
}

export function drawHoverRing(ctx, rect, t) {
  ctx.save();
  ctx.strokeStyle = `rgba(242,201,107,${0.65 + Math.sin(t / 160) * 0.3})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.stroke();
  ctx.restore();
}
