// Dot, Murmur's mascot, lives on its project page. A port of the app's Mascot.kt and
// MascotArt.kt (Jetpack Compose) to a canvas: two eyes on a round face, the lids carry the mood.
// It is the red face in the logo on the cover: it takes the logo's place, comes alive, jumps out
// onto the page and waves hello, then hops after your cursor (or your taps) and sits down a
// little way from it. Run the pointer over it to stroke it, click it, hold it down; left alone it
// keeps itself busy and dozes off. Only its round body takes clicks (they're for it, not for
// whatever it sits on), and it only runs while the page is open.

const INK = [13, 13, 13];
const PAPER = [255, 255, 255];
const RED = [255, 70, 50];     // the app's signal red, while it listens and while it's the logo
// where Dot looks in the logo (LOOK in the app's docs/logo/make_logo.py), in this file's gaze units
const LOGO_LOOK = { x: 0.478, y: -0.492 };

const GAP = 1.05;              // how far from the cursor it sits down, in body sizes
const MAX_SPEED = 820;         // px per second
const DOZE_AFTER = 45;         // seconds with nobody around before it nods off
const DOZE_AT_NIGHT = 25;
const CANCEL = Symbol("cancel");
const ZERO = { x: 0, y: 0 };

/* ---------- motion, the way Compose's Animatable does it ---------- */
function bezier(x1, y1, x2, y2) {
  const at = (a, b, t) => ((1 - 3 * b + 3 * a) * t + 3 * b - 6 * a) * t * t + 3 * a * t;
  return (x) => {
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 18; i++) {
      if (at(x1, x2, t) < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return at(y1, y2, t);
  };
}
const fastOutSlowIn = bezier(0.4, 0, 0.2, 1);
const linear = (x) => x;
const spring = (z, k) => ({ z, k });
const tween = (ms, ease = fastOutSlowIn) => ({ ms, ease });
const SOFT = spring(0.62, 130);
const GLANCE = spring(0.62, 340);
const STIFF = spring(1, 1500);   // Compose's default spring

// Springs keep their velocity, so a new target mid-flight bends the motion. Starting an
// animation cancels the one in progress, and whoever waited for that one stops (see act).
class Anim {
  constructor(v) { this.rest = v; this.reset(); }
  reset() { this.v = this.rest; this.vel = 0; this.job = null; }
  to(target, spec) {
    this.job?.reject?.(CANCEL);
    return new Promise((resolve, reject) => { this.job = { target, spec, from: this.v, t: 0, resolve, reject }; });
  }
  // follow a target nobody waits for (Compose's animateFloatAsState)
  set(target, spec) {
    if (this.job ? this.job.target === target : this.v === target) return;
    this.job?.reject?.(CANCEL);
    this.job = { target, spec, from: this.v, t: 0 };
  }
  snap(v) {
    this.job?.reject?.(CANCEL);
    this.job = null;
    this.v = v;
    this.vel = 0;
  }
  step(dt) {
    const j = this.job;
    if (!j) return;
    if (j.spec.ms) {
      j.t += dt * 1000;
      const u = Math.min(1, j.t / j.spec.ms);
      this.v = j.from + (j.target - j.from) * j.spec.ease(u);
      if (u < 1) return;
    } else {
      const n = Math.ceil(dt * 240), h = dt / n, damp = 2 * j.spec.z * Math.sqrt(j.spec.k);
      for (let i = 0; i < n; i++) {
        this.vel += (-j.spec.k * (this.v - j.target) - damp * this.vel) * h;
        this.v += this.vel * h;
      }
      if (Math.abs(this.v - j.target) > 0.01 || Math.abs(this.vel) > 0.01) return;
    }
    this.v = j.target;
    this.vel = 0;
    this.job = null;
    j.resolve?.();
  }
}

// eyeOpen, eyeHappy, eyeSize, eyeTilt, eyeAsym, lookX, lookY, tilt
const FACES = {
  calm: [1, 0, 1, 0, 0, 0, 0, 0],
  listening: [1, 0, 1.16, 0, 0, 0, -0.1, 0],
  thinking: [0.85, 0, 0.95, 0, 0, 0.55, -0.65, 6],
  happy: [1, 1, 1.05, 0, 0, 0, 0, 0],
  sleepy: [0.08, 0, 1, 0, 0, 0, 0.35, -4],
  confused: [1, 0, 1, 0.22, 0.55, -0.3, 0, -9],
  curious: [1, 0, 1.1, 0, 0.15, 0.45, 0.2, 8],
  surprised: [1, 0, 1.35, 0, 0, 0, -0.1, 0],
  scared: [1, 0, 1.28, 0.2, 0, 0, -0.05, 0],
};

// tiny dot-matrix glyphs, in the spirit of the app's Doto timer
const Z = ["#####", "...#.", "..#..", ".#...", "#####"];
const HEART = [".#.#.", "#####", "#####", ".###.", "..#.."];
const SWEAT = ["..#..", ".###.", "#####", "#####", ".###."];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
const rgba = (c, a = 1) => `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a.toFixed(3)})`;
const rand = (a, b) => a + Math.random() * (b - a);
const side = () => (Math.random() < 0.5 ? -1 : 1);
const night = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
const ignore = (e) => { if (e !== CANCEL) throw e; };
const go = (p) => p.catch(ignore);                    // a part that may be cut short
const all = (...ps) => Promise.all(ps.map(go));

export function mount(view) {
  const canvas = document.createElement("canvas");
  canvas.className = "mascot";
  canvas.setAttribute("aria-hidden", "true");
  const body = document.createElement("div");
  body.className = "mascot-body";
  body.setAttribute("aria-hidden", "true");
  body.hidden = true;
  view.append(canvas, body);
  const ctx = canvas.getContext("2d");
  const logo = view.querySelector(".detail-tile .murmur-face");   // Dot as the logo draws it
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const touchFirst = matchMedia("(hover: none)");

  let s = 72, dpr = 1, w = 0, h = 0;
  let on = false, raf = 0, last = 0, clock = 0, drawnAt = -1, placed = "", hitAt = "";
  let room = 1, cw = 0, ch = 0, nudge = ZERO;   // the canvas fits Dot at `room` times its size
  let gen = 0, busy = 0, lockGaze = 0;
  let mood = "calm", expression = null, asleep = false, ready = false;
  let energy = 0.6, lastPlay = 0, petGen = 0;
  let pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  let chasing = false, trotting = false, ran = 0, phase = 0, amp = 0, air = 0, travelLean = 0, liftPx = 0;
  let leapFrom = null, leapTo = null, leapArc = 0, leapLift = 0;
  let seat = null, still = false;   // the logo's face while Dot sits in it; still: it holds the logo's look
  let pointer = null;   // {x, y, t, touch}: where it's headed
  let hover = null;     // {x, y, t}: the pointer stroking it
  let press = null;     // {id, x, y, t, squished, moved}
  let lookTarget = ZERO, scrollLook = null, armSide = 1;
  let nextBlink = 0, nextGlance = 0, nextIdle = 0, nextNap = 0, previousIdle = -1;
  const taps = [];
  const timers = [];

  const anims = [];
  const A = (v) => { const a = new Anim(v); anims.push(a); return a; };
  // body parts that play and idle behaviour move
  const blink = A(1), gazeX = A(0), gazeY = A(0), followX = A(0), followY = A(0), hop = A(0), shake = A(1),
    heart = A(1), lean = A(0), stretch = A(0), purr = A(0), wink = A(0), arm = A(0), armSwing = A(0),
    sweat = A(1), appear = A(0), leapU = A(1);
  // the logo: how big Dot is next to its usual size, how red, and how much it moves on its own
  const big = A(1), tint = A(0), alive = A(1);
  // the face, easing toward the mood it shows
  const eyeOpen = A(1), eyeHappy = A(0), eyeSize = A(1), eyeTilt = A(0), eyeAsym = A(0),
    lookX = A(0), lookY = A(0), tilt = A(0), listen = A(0), sleepy = A(0), thinking = A(0);

  const wait = (ms) => new Promise((resolve) => timers.push({ at: clock + ms / 1000, resolve }));
  const shown = () => expression ?? (asleep ? "sleepy" : trotting ? "happy" : mood);

  async function act(fn) {
    const g = gen;
    busy++;
    try { await fn(); } catch (e) { ignore(e); } finally { if (g === gen) busy--; }
  }
  async function feel(m, ms) {
    expression = m;
    await wait(ms);
    if (expression === m) expression = null;
  }
  async function hopOnce(height) {
    await hop.to(height, tween(170));
    // coming down overshoots below zero: that is the squash on landing
    await hop.to(0, spring(0.38, 520));
  }
  async function blinkOnce(close = 70, hold = 0, reopen = 120) {
    await blink.to(0, tween(close));
    if (hold) await wait(hold);
    await blink.to(1, tween(reopen));
  }
  async function popHeart(ms) {
    heart.snap(0);
    await heart.to(1, tween(ms, linear));
  }
  async function wobble(from, ms) {
    shake.snap(from);
    await shake.to(1, tween(ms, linear));
  }

  /* ---------- big moments ---------- */
  // A jump across the page that rises `rise` px above where it took off: a thrown ball's
  // parabola, so it slows at the top and falls faster than it rose.
  async function leap(to, ms, rise) {
    const dy = Math.max(0, to.y - pos.y);
    leapArc = dy + 2 * rise + 2 * Math.sqrt(rise * (dy + rise));
    leapFrom = { ...pos };
    leapTo = to;
    leapU.snap(0);
    try { await leapU.to(1, tween(ms, linear)); } finally { leapFrom = null; leapLift = 0; }
  }

  // the rings of the logo ripple out as Dot pushes off from it
  function splash() {
    view.querySelectorAll(".detail-tile .murmur-ring").forEach((ring, i) => {
      ring.animate?.([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }], { duration: 760, delay: i * 90, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", composite: "add" });
    });
  }

  // Says hello: a little arm pops out from behind its face and waves, eyes smiling. In the
  // morning it stretches first; late at night the wave is a slow, drowsy one and it yawns after.
  async function greet() {
    const hour = new Date().getHours();
    const late = hour >= 22 || hour < 5;
    lockGaze++;
    try {
      if (hour >= 5 && hour <= 9) {
        expression = "sleepy";
        await go((async () => {
          await stretch.to(0.15, spring(0.8, 40));
          await wait(300);
          await stretch.to(0, spring(0.5, 160));
        })());
      }
      armSide = side();
      expression = "happy";
      lookTarget = { x: 0, y: -0.3 };
      go(hopOnce(late ? 0.2 : 0.5));
      go(lean.to(-5 * armSide, spring(0.6, 160)));   // leans away from the arm, so it shows
      go(arm.to(1, spring(0.45, 340)));
      await wait(140);
      const swing = late ? 300 : 170;
      for (let i = 0; i < (late ? 2 : 4); i++) await armSwing.to(i % 2 ? -18 : 16, tween(swing));
      await armSwing.to(0, tween(swing / 2));
      go(lean.to(0, spring(0.5, 140)));
      await arm.to(0, spring(0.9, 260));
      lookTarget = ZERO;
      if (late) {
        expression = "sleepy";
        await go((async () => {
          await stretch.to(0.12, spring(0.8, 30));
          await wait(400);
          await stretch.to(0, spring(0.5, 120));
        })());
      } else {
        await wait(350);
      }
    } finally {
      lockGaze--;
      if (expression === "happy" || expression === "sleepy") expression = null;
    }
  }

  // The phone turned under it: jumps out of its skin with a bead of sweat, cowers trembling,
  // looks around for whatever did that, then straightens up with a sigh of relief.
  async function fright() {
    expression = "scared";
    lockGaze++;
    try {
      go((async () => { sweat.snap(0); await sweat.to(1, tween(1900, linear)); })());
      go(wobble(0.5, 450));
      go(hopOnce(1.1));
      await wait(380);
      go(stretch.to(-0.12, spring(0.7, 420)));
      go((async () => {
        for (let i = 0; i < 12; i++) {
          const a = 3 * (1 - i / 12);
          await lean.to(i % 2 ? -a : a, tween(40));
        }
        await lean.to(0, spring(0.6, 300));
      })());
      const first = side();
      for (const [x, y] of [[0.9, 0], [-0.9, 0], [0.8, -0.25]]) {
        lookTarget = { x: x * first, y };
        await wait(230);
      }
      lookTarget = ZERO;
      await wait(250);
    } finally {
      lockGaze--;
      if (expression === "scared") expression = null;
    }
    go((async () => {
      await stretch.to(0.06, spring(0.8, 90));
      await stretch.to(0, spring(0.5, 200));
    })());
  }

  // spun around once too often: wobbles with its eyes going round
  async function dizzy() {
    lockGaze++;
    try {
      go(wobble(0, 1300));
      go(lean.to(0, STIFF));
      go((async () => {
        for (let k = 0; k <= 16; k++) {
          const a = (k / 8) * 2 * Math.PI;
          lookTarget = { x: Math.cos(a) * 0.7, y: Math.sin(a) * 0.5 };
          await wait(75);
        }
        lookTarget = ZERO;
      })());
      await feel("confused", 1500);
    } finally {
      lockGaze--;
    }
  }

  // a click gets a different reaction each time; too many make it dizzy
  function tapped() {
    energy = 1;
    taps.push(clock);
    while (taps.length && clock - taps[0] > 2) taps.shift();
    const count = taps.length;
    act(async () => {
      if (taps.length >= 5) {
        taps.length = 0;
        return dizzy();
      }
      switch (Math.floor(Math.random() * 4)) {
        case 0:
          go(popHeart(1400));
          go(hopOnce(0.8));
          return feel("happy", 1100);
        case 1:
          // giggles
          go((async () => {
            for (let i = 0; i < 4; i++) await lean.to(i % 2 ? -6 : 6, spring(0.5, 900));
            await lean.to(0, spring(0.4, 400));
          })());
          return feel("happy", 900);
        case 2:
          go(hopOnce(0.35));
          await feel("surprised", 450);
          // unless another click came meanwhile (and maybe made it dizzy)
          if (taps.length === count) await feel("happy", 700);
          return;
        default:
          // a spin in the air
          go(hopOnce(1));
          go((async () => { lean.snap(0); await lean.to(360, tween(520)); lean.snap(0); })());
          return feel("happy", 900);
      }
    });
  }

  /* ---------- idle life: energy rises when someone plays and sinks while it's left alone ---------- */
  const IDLE = [
    // [lazy, lively, act]: how likely, between a sleepy Dot and a lively one
    [3, 1.5, async () => {
      // looks at you and slow-blinks: the cat way of saying it likes you
      lookTarget = ZERO;
      await wait(350);
      await blinkOnce(220, 260, 320);
    }],
    [2, 2, async () => {
      // looks around the room
      const first = side();
      lookTarget = { x: 0.9 * first, y: 0 };
      await wait(700);
      lookTarget = { x: -0.9 * first, y: -0.1 };
      await wait(800);
      lookTarget = ZERO;
    }],
    [2, 0.4, async () => {
      // daydreams: eyes drift up and the lids flutter
      lookTarget = { x: Math.random() - 0.5, y: -0.85 };
      await feel("thinking", 2200);
      lookTarget = ZERO;
    }],
    [2, 1, async () => {
      // sways, the way small things do when they're content
      await lean.to(5 * side(), spring(0.7, 25));
      await lean.to(0, spring(0.6, 25));
    }],
    [1, 1.2, async () => {
      // stretches: tall and happy, then settles with a bounce
      expression = "happy";
      await stretch.to(0.16, spring(0.7, 60));
      await wait(300);
      await stretch.to(-0.07, spring(0.6, 300));
      if (expression === "happy") expression = null;
      await stretch.to(0, spring(0.35, 260));
    }],
    [0.3, 2, async () => {
      // wiggles
      for (let i = 0; i < 3; i++) await lean.to(i % 2 ? -8 : 8, spring(0.55, 500));
      await lean.to(0, spring(0.4, 300));
    }],
    [0.2, 2, async () => {
      await hopOnce(0.45);
      await wait(140);
      await hopOnce(0.3);
    }],
    [0.2, 1.6, async () => {
      // bounces in rhythm, as if humming something
      const humming = feel("happy", 1100);
      for (let i = 0; i < 3; i++) { await hopOnce(0.16); await wait(70); }
      await humming;
    }],
    [1, 1.5, async () => {
      // notices something off to the side
      lookTarget = { x: side(), y: -0.15 };
      expression = "surprised";
      await hopOnce(0.25);
      await wait(500);
      if (expression === "surprised") expression = "curious";
      await wait(900);
      if (expression === "curious") expression = null;
      lookTarget = ZERO;
    }],
    [2, 0.2, async () => {
      // yawns: stretches up with its eyes squeezed, then a little shake
      expression = "sleepy";
      await stretch.to(0.13, spring(0.8, 30));
      await wait(500);
      await stretch.to(0, spring(0.5, 120));
      if (expression === "sleepy") expression = null;
      await wobble(0.55, 380);
    }],
    [0.5, 1.5, async () => {
      // winks at you
      const eye = side();
      lookTarget = ZERO;
      await all(lean.to(3 * eye, spring(0.6, 200)), wink.to(eye, tween(90)));
      await wait(240);
      await wink.to(0, tween(150));
      await lean.to(0, spring(0.6, 120));
    }],
    [1, 1.5, async () => {
      // tilts its head one way, then the other
      expression = "curious";
      const first = side();
      lookTarget = { x: 0.5 * first, y: 0.1 };
      await lean.to(9 * first, spring(0.6, 120));
      await wait(650);
      lookTarget = { x: -0.5 * first, y: 0.1 };
      await lean.to(-9 * first, spring(0.6, 120));
      await wait(650);
      await lean.to(0, spring(0.55, 90));
      if (expression === "curious") expression = null;
      lookTarget = ZERO;
    }],
    [0.3, 0.6, async () => {
      // sneezes: two breaths in, then "choo"
      expression = "happy";
      await stretch.to(0.08, spring(0.8, 60));
      await stretch.to(0.02, spring(0.8, 120));
      await stretch.to(0.12, spring(0.8, 60));
      await all(
        (async () => { await stretch.to(-0.16, spring(0.5, 900)); await stretch.to(0, spring(0.35, 300)); })(),
        wobble(0.4, 450),
        hopOnce(0.3),
      );
      await feel("surprised", 400);
    }],
    [1.5, 0, async () => {
      // nods off for a moment and catches itself
      expression = "sleepy";
      await all(lean.to(6 * side(), spring(0.9, 15)), stretch.to(-0.06, spring(0.9, 15)));
      await wait(500);
      expression = "surprised";
      await all(lean.to(0, spring(0.4, 300)), stretch.to(0, spring(0.4, 300)), hopOnce(0.3));
      await wait(350);
      if (expression === "surprised") expression = null;
    }],
    [0.3, 1, async () => {
      // shakes itself off like a dog
      const happy = feel("happy", 800);
      await wobble(0, 650);
      await happy;
    }],
    [1.5, 0.8, async () => {
      // glances down at the page
      lookTarget = { x: Math.random() * 0.8 - 0.4, y: 0.9 };
      await wait(1400);
      lookTarget = ZERO;
    }],
    [0.3, 0.6, async () => {
      // rolls its eyes around
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * 2 * Math.PI - Math.PI / 2;
        lookTarget = { x: Math.cos(a) * 0.8, y: Math.sin(a) * 0.6 };
        await wait(85);
      }
      lookTarget = ZERO;
    }],
    [0.4, 0.6, async () => {
      // squints at you, suspicious
      lookTarget = ZERO;
      await all(lean.to(3 * side(), spring(0.7, 120)), blink.to(0.45, tween(260)));
      await wait(900);
      await blink.to(1, tween(200));
      await lean.to(0, spring(0.6, 120));
    }],
  ];

  function idle() {
    energy = Math.max(0.1, energy - (night() ? 0.08 : 0.04));
    if (clock - lastPlay > (night() ? DOZE_AT_NIGHT : DOZE_AFTER)) {
      asleep = true;
      return;
    }
    // weighted by energy, never the same thing twice in a row
    const weights = IDLE.map(([lazy, lively], i) => (i === previousIdle ? 0 : lazy + (lively - lazy) * energy));
    let pick = Math.random() * weights.reduce((a, b) => a + b, 0);
    let i = weights.findIndex((wt) => (pick -= wt) < 0);
    if (i < 0) i = weights.length - 1;
    previousIdle = i;
    act(IDLE[i][2]);
  }

  // someone's around: it stays awake, and wakes with a start if it had dozed off
  function play() {
    lastPlay = clock;
    energy = Math.max(energy, 0.7);
    if (!asleep) return;
    asleep = false;
    act(async () => {
      await feel("surprised", 350);
      await hopOnce(0.4);
      await feel("happy", 700);
    });
  }

  /* ---------- following you ---------- */
  function bounds(p) {
    return { x: clamp(p.x, s * 0.55, w - s * 0.55), y: clamp(p.y, s * 0.7, h - s * 0.6) };
  }

  function move(dt) {
    if (seat) {
      // sits exactly where the logo's face is, at its size, even if the page scrolls
      const r = seat.getBoundingClientRect();
      pos = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      big.snap(r.width / (0.88 * s));
      liftPx = 0;
      return;
    }
    if (leapFrom) {
      const u = leapU.v;
      pos = { x: leapFrom.x + (leapTo.x - leapFrom.x) * u, y: leapFrom.y + (leapTo.y - leapFrom.y) * u };
      leapLift = leapArc * u * (1 - u);
      liftPx = leapLift + Math.max(hop.v, 0) * 0.13 * s;
      return;
    }
    let goal = null;
    if (ready && !press && !hover) {
      if (pointer) {
        // sits down a little way from the cursor, on whichever side it came from
        const dx = pos.x - pointer.x, dy = pos.y - pointer.y, d = Math.hypot(dx, dy) || 1, gap = GAP * s;
        if (d > gap + (chasing ? 1 : s * 0.25)) goal = bounds({ x: pointer.x + (dx / d) * gap, y: pointer.y + (dy / d) * gap });
      } else if (touchFirst.matches) {
        // on a touch screen it waits in the corner, out of the way
        const corner = { x: w - s * 0.8, y: h - s * 0.85 };
        if (Math.hypot(corner.x - pos.x, corner.y - pos.y) > 2) goal = corner;
      }
    }
    let tx = 0, ty = 0;
    if (goal) {
      const gx = goal.x - pos.x, gy = goal.y - pos.y, gd = Math.hypot(gx, gy);
      if (gd > 1) {
        const sp = clamp(gd * 5, 40, MAX_SPEED);
        tx = (gx / gd) * sp;
        ty = (gy / gd) * sp;
      }
    }
    const k = 1 - Math.exp(-9 * dt);
    vel.x += (tx - vel.x) * k;
    vel.y += (ty - vel.y) * k;
    pos = bounds({ x: pos.x + vel.x * dt, y: pos.y + vel.y * dt });
    const speed = Math.hypot(vel.x, vel.y);

    if (goal) ran += speed * dt;
    else if (chasing && ran > 4 * s) {
      // made it: a little landing hop
      go(hopOnce(0.3));
      if (!expression) feel("happy", 600);
    }
    if (!goal) ran = 0;
    chasing = goal !== null;
    trotting = speed > 140;

    // it hops along rather than glides: a bounce per step, leaning into the run
    amp += (Math.min(1, speed / 260) - amp) * (1 - Math.exp(-10 * dt));
    if (amp > 0.02) phase += dt * Math.PI * (2.4 + Math.min(2, speed / 300));
    air = Math.abs(Math.sin(phase)) * amp;
    travelLean = clamp(vel.x * 0.02, -12, 12);
    liftPx = (Math.max(hop.v, 0) + air * 0.8) * 0.13 * s;
  }

  function onBody(p) {
    return ready && appear.v > 0.5 && Math.hypot(p.x - pos.x, p.y - (pos.y - liftPx)) < 0.44 * s * 1.1;
  }

  // the eyes get there fast with a little overshoot; the body follows later
  function look() {
    if (still) return;
    let at = lookTarget;
    if (!lockGaze) {
      const touch = hover || press;
      if (touch) {
        const r = 0.44 * s;
        at = { x: clamp((touch.x - pos.x) / r, -1, 1), y: clamp((touch.y - pos.y + liftPx) / r, -1, 1) * 0.8 };
      } else if (pointer && (chasing || clock - pointer.t < 1.5)) {
        const dx = pointer.x - pos.x, dy = pointer.y - pos.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (1.5 * s));
        at = { x: (dx / d) * k, y: (dy / d) * k * 0.8 };
      } else if (scrollLook && clock < scrollLook.until) {
        at = { x: 0, y: scrollLook.y };
      }
    }
    gazeX.set(at.x, GLANCE);
    gazeY.set(at.y, GLANCE);
    followX.set(at.x, spring(0.5, 40));
    followY.set(at.y, spring(0.55, 40));
  }

  function tick(dt) {
    if (press && !press.squished && !press.moved && clock - press.t > 0.42) {
      press.squished = true;
      go(stretch.to(-0.2, spring(0.6, 260)));
    }
    if (hover && clock - hover.t > 1.2) endPet();
    // a tap on a touch screen: it hops over, has a look, then goes back to its corner
    if (pointer?.touch && clock - pointer.t > 5) pointer = null;
    move(dt);
    look();

    if (clock >= nextBlink) {
      nextBlink = clock + rand(2.2, 5.6);
      go((async () => {
        await blinkOnce();
        if (Math.random() < 0.2) { await wait(90); await blinkOnce(); }
      })());
    }
    const m = shown();
    if (clock >= nextGlance) {
      const [range, lo, hi] = m === "calm" ? [0.5, 1.5, 4] : m === "curious" ? [0.75, 0.7, 1.6] : m === "thinking" ? [0.3, 1.2, 2.6] : [0, 2, 4];
      nextGlance = clock + rand(lo, hi);
      if (!busy) lookTarget = !range || Math.random() < 0.35 ? ZERO : { x: (Math.random() * 2 - 1) * range, y: (Math.random() * 2 - 1) * range * 0.45 };
    }
    if (ready && clock >= nextIdle) {
      nextIdle = clock + (energy > 0.6 ? rand(1.8, 4.5) : rand(2.8, 7));
      const around = pointer && clock - pointer.t < 1.5;
      if (!asleep && !busy && !hover && !press && !chasing && !around) idle();
    }
    if (asleep && clock >= nextNap) {
      nextNap = clock + rand(4, 9);
      act(() => hopOnce(0.06));
    }

    const f = FACES[m];
    eyeOpen.set(f[0], SOFT);
    eyeHappy.set(f[1], SOFT);
    eyeSize.set(f[2], spring(0.5, 180));
    eyeTilt.set(f[3], SOFT);
    eyeAsym.set(f[4], SOFT);
    lookX.set(f[5], SOFT);
    lookY.set(f[6], SOFT);
    tilt.set(f[7], spring(0.5, 90));
    listen.set(m === "listening" ? 1 : 0, SOFT);
    sleepy.set(m === "sleepy" ? 1 : 0, tween(600));
    thinking.set(m === "thinking" ? 1 : 0, tween(400));
  }

  /* ---------- drawing (MascotArt.kt) ---------- */
  function dots(list, r) {
    ctx.beginPath();
    for (const [x, y] of list) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 2 * Math.PI); }
    ctx.fill();
  }

  function glyph(rows, cx, cy, step, alpha) {
    if (alpha < 0.005) return;
    const list = [];
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") list.push([cx + (x - 2) * step, cy + (y - 2) * step]); }));
    ctx.fillStyle = rgba(INK, alpha);
    dots(list, step * 0.42);
  }

  // One eye: a rounded box, cut from above by a (possibly slanted) lid and from below by a
  // curved one. The lids are drawn in the face colour over the eye, clipped to it.
  function eye(p, sd, mid, sz, eyeColor, face) {
    const open = p.open * (1 - clamp(sd < 0 ? -p.wink : p.wink, 0, 1));
    const k = p.eyeSize * (1 + sd * p.eyeAsym * 0.22);
    // curious: the eye on the side it looks toward grows (not in the logo, where both are the same)
    const toward = Math.max(0, sd * p.lookX) * p.alive;
    const halfW = sz * 0.12 * k * (1 + 0.08 * toward) * (1 + 0.16 * clamp(1 - open, 0, 1));
    const halfH = sz * 0.112 * k * (1 + 0.22 * toward);
    const cx = mid.x + sd * sz * 0.175 + p.lookX * sz * 0.09;
    const cy = mid.y + p.lookY * sz * 0.07;
    const left = cx - halfW, top = cy - halfH;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(left, top, halfW * 2, halfH * 2, Math.min(halfW, halfH) * 0.85) : ctx.rect(left, top, halfW * 2, halfH * 2);
    ctx.fill();

    const flutter = p.thinking * 0.1 * (0.5 + 0.5 * Math.sin(p.t * 5 + sd * 1.3));
    const slant = Math.abs(p.eyeTilt) * 0.3;   // a slanted lid has to come down a little for the slant to show
    const lidY = top + 2 * halfH * ((1 - open) * 0.97 + flutter + slant);
    const angle = sd * p.eyeTilt * 1.6;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, halfW * 2, halfH * 2);
    ctx.clip();
    ctx.fillStyle = face;
    if (lidY > top - halfH) {
      const ax = Math.cos(angle) * halfW * 3, ay = Math.sin(angle) * halfW * 3;
      const ux = Math.sin(angle) * halfH * 4, uy = -Math.cos(angle) * halfH * 4;
      ctx.beginPath();
      ctx.moveTo(cx - ax, lidY - ay);
      ctx.lineTo(cx + ax, lidY + ay);
      ctx.lineTo(cx + ax + ux, lidY + ay + uy);
      ctx.lineTo(cx - ax + ux, lidY - ay + uy);
      ctx.fill();
    }
    if (p.happy > 0.01) {
      const rx = halfW * 1.7, ry = halfH * 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, cy + halfH + ry - p.happy * halfH * 1.05, rx, ry, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw() {
    const t = clock;
    const lis = clamp(listen.v, 0, 1);
    const voice = lis > 0.01 ? 0.35 + 0.3 * Math.sin(t * 7) : 0;   // it hums along while it's still the record button
    const period = 3.4 + 1.6 * sleepy.v - lis;
    const breath = Math.sin((2 * Math.PI * t) / period) * alive.v;
    const hv = hop.v, st = stretch.v;
    let sy = (1 + 0.022 * breath + voice * lis * 0.035) * (1 + st);
    let sx = (1 - 0.015 * breath + voice * lis * 0.02) * (1 - st * 0.6);
    if (hv < 0) { sy += hv * 0.55; sx -= hv * 0.4; }
    else { sy += Math.min(hv, 1) * 0.05; sx -= Math.min(hv, 1) * 0.035; }
    // between steps it stretches in the air and squashes for a moment where it lands
    const land = Math.pow(1 - Math.abs(Math.sin(phase)), 6) * amp;
    sy += air * 0.04 - land * 0.09;
    sx -= air * 0.03 - land * 0.07;
    const wob = shake.v < 1 ? Math.sin(shake.v * Math.PI * 5) * (1 - shake.v) * 9 : 0;
    // the eyes never quite rest: tiny drifts on top of wherever they look
    const driftX = (0.03 * Math.sin(t * 1.3) + 0.015 * Math.sin(t * 3.1 + 1)) * alive.v;
    const driftY = 0.02 * Math.sin(t * 1.7 + 2) * alive.v;
    const p = {
      t,
      alive: alive.v,
      open: eyeOpen.v * (1 - (1 - blink.v) * (1 - eyeHappy.v)),
      happy: eyeHappy.v,
      eyeSize: eyeSize.v,
      eyeTilt: eyeTilt.v,
      eyeAsym: eyeAsym.v,
      lookX: lookX.v + gazeX.v + driftX,
      lookY: lookY.v + gazeY.v + driftY + lis * voice * 0.55 * Math.sin(t * 9),
      wink: wink.v,
      thinking: thinking.v,
    };
    const lift = Math.max(hv, 0) + air * 0.8;
    const shiftX = followX.v * 0.03 + purr.v * 0.004 * Math.sin(t * 55);
    const shiftY = followY.v * 0.015;
    const turn = tilt.v + wob + lean.v + followX.v * 4 + travelLean;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    const grow = Math.max(0, appear.v) * big.v;
    if (grow < 0.01) return;
    // the canvas sits on whole device pixels (see place); the rest of the way is drawn, so it
    // stays as sharp as the logo it stands in for
    ctx.translate(nudge.x + s * (room - 1), nudge.y + 1.1 * s * (room - 1));
    const mid = { x: s, y: 1.1 * s };
    const radius = s * 0.44;
    const feet = { x: mid.x, y: mid.y + radius };
    if (grow !== 1) {
      ctx.translate(mid.x, mid.y);
      ctx.scale(grow, grow);
      ctx.translate(-mid.x, -mid.y);
    }
    const red = Math.max(lis, tint.v);
    // a flat contact shadow, smaller while it's in the air
    const up = Math.min(1, lift + leapLift / (0.13 * s));
    ctx.fillStyle = rgba(INK, 0.08 * (1 - 0.5 * up) * (1 - red));
    ctx.beginPath();
    ctx.ellipse(feet.x + shiftX * s, feet.y, radius * 0.72 * (1 - 0.3 * up), s * 0.045, 0, 0, 2 * Math.PI);
    ctx.fill();
    if (lis > 0.01) {
      // the voice ripples out in dots around the face
      for (let ring = 0; ring < 2; ring++) {
        const count = 26 + ring * 8, r = radius + s * (0.035 + ring * 0.035) * (0.6 + voice), list = [];
        for (let i = 0; i < count; i++) {
          const a = (2 * Math.PI * i) / count + t * (0.3 - ring * 0.2);
          list.push([mid.x + Math.cos(a) * r, mid.y + Math.sin(a) * r]);
        }
        ctx.fillStyle = rgba(RED, lis * (0.45 - ring * 0.2) * (0.4 + voice));
        dots(list, Math.max(0.8, s * 0.01));
      }
    }

    ctx.translate(shiftX * s, shiftY * s - lift * s * 0.13);
    ctx.translate(feet.x, feet.y);
    ctx.rotate((turn * Math.PI) / 180);
    ctx.scale(sx, sy);
    ctx.translate(-feet.x, -feet.y);
    const face = rgba(mix(INK, RED, red));
    // A short, fat stub of an arm from a shoulder inside the face, so the face hides where it
    // joins. Everything gets a paper-coloured rim first, so it still shows over the dark
    // screenshots; the logo has none, so it comes in as the red goes.
    const shoulder = { x: mid.x + armSide * radius * 0.65, y: mid.y };
    const angle = ((35 + armSwing.v) * Math.PI) / 180;
    const reach = radius * (0.1 + 0.62 * arm.v);
    const hand = { x: shoulder.x + armSide * Math.sin(angle) * reach, y: shoulder.y - Math.cos(angle) * reach };
    const rim = (1.5 * (1 - tint.v)) / Math.max(0.5, Math.min(sx, sy) * grow);
    ctx.lineCap = "round";
    for (const [color, grow] of [[rgba(PAPER), rim], [face, 0]]) {
      if (arm.v > 0.01) {
        ctx.strokeStyle = color;
        ctx.lineWidth = s * 0.19 + grow * 2;
        ctx.beginPath();
        ctx.moveTo(shoulder.x, shoulder.y);
        ctx.lineTo(hand.x, hand.y);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(mid.x, mid.y, radius + grow, 0, 2 * Math.PI);
      ctx.fill();
    }
    const eyes = rgba(PAPER);
    const faceMid = { x: mid.x, y: mid.y - s * 0.035 };   // eyes sit a little above the middle
    eye(p, -1, faceMid, s * 0.92, eyes, face);
    eye(p, 1, faceMid, s * 0.92, eyes, face);
    if (sleepy.v > 0.01) {
      for (let k = 0; k < 2; k++) {
        const f = (t * 0.32 + k * 0.5) % 1;
        glyph(Z, mid.x + s * 0.36 + f * s * 0.08, mid.y - s * 0.36 - f * s * 0.16, s * (0.012 + 0.01 * f), sleepy.v * Math.sin(Math.PI * f));
      }
    }
    if (sweat.v < 1) {
      // pops out beside the head and slides down it
      const pop = Math.min(1, sweat.v * 6);
      glyph(SWEAT, mid.x + s * 0.45, mid.y - s * (0.3 - 0.07 * sweat.v), s * 0.024 * (0.6 + 0.4 * pop), (1 - sweat.v) * pop);
    }
    if (heart.v < 1) {
      const pop = Math.min(1, heart.v * 5);
      glyph(HEART, mid.x - s * 0.36, mid.y - s * (0.4 + 0.12 * heart.v), s * 0.022 * (0.6 + 0.4 * pop), (1 - heart.v) * pop);
    }
  }

  function place() {
    const x = pos.x - s * room, y = pos.y - leapLift - 1.1 * s * room;
    const px = Math.round(x * dpr) / dpr, py = Math.round(y * dpr) / dpr;
    nudge = { x: x - px, y: y - py };
    const at = `translate(${px}px, ${py}px)`;
    if (at !== placed) canvas.style.transform = placed = at;
    const r = 0.44 * s * 1.1;
    const hit = `translate(${(pos.x - r).toFixed(1)}px, ${(pos.y - liftPx - r).toFixed(1)}px)`;
    if (hit !== hitAt) body.style.transform = hitAt = hit;
    const out = ready && appear.v > 0.5;
    if (body.hidden === out) body.hidden = !out;
  }

  function fit() {
    cw = Math.ceil(2 * s * room);
    ch = Math.ceil(2.4 * s * room);
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    placed = "";
  }

  /* ---------- the loop: smooth while something moves, frugal while it just sits there ---------- */
  function frame(ts) {
    raf = 0;
    if (!on) return;
    if (!view.classList.contains("open") || reducedMotion.matches) {
      on = false;
      return;
    }
    const dt = Math.min(1 / 30, (ts - last) / 1000 || 0);
    last = ts;
    clock += dt;
    if (timers.length) {
      const due = timers.filter((tm) => tm.at <= clock).sort((a, b) => a.at - b.at);
      if (due.length) {
        timers.splice(0, timers.length, ...timers.filter((tm) => tm.at > clock));
        for (const tm of due) tm.resolve();
      }
    }
    tick(dt);
    for (const a of anims) a.step(dt);
    // a bigger canvas only while Dot is bigger than usual (resizing clears it, so draw right after)
    const want = Math.max(1, big.v);
    const refit = want > room || (room > 1 && want === 1);
    if (refit) {
      room = want;
      fit();
    }
    const m = shown();
    const lively = chasing || amp > 0.01 || busy > 0 || hover || press || anims.some((a) => a.job) || (m !== "calm" && m !== "sleepy");
    if (refit || lively || clock - drawnAt >= (asleep ? 0.1 : 0.066)) {
      place();
      draw();
      drawnAt = clock;
    }
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (raf || !on || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = innerWidth;
    h = innerHeight;
    s = w <= 720 ? 58 : 72;
    fit();
    body.style.width = body.style.height = `${0.88 * s * 1.1}px`;
    if (!seat && !leapFrom) pos = bounds(pos);
    hitAt = "";
  }

  /* ---------- your pointer ---------- */
  function endPet() {
    hover = null;
    go(purr.to(0, tween(600)));
    go(lean.to(0, spring(0.5, 120)));
    go(stretch.to(0, spring(0.5, 200)));
    // a contented moment before going back to whatever it was doing
    const g = ++petGen;
    wait(900).then(() => { if (g === petGen && !hover && expression === "happy") expression = null; });
  }

  window.addEventListener("pointermove", (e) => {
    if (!on || e.pointerType === "touch") return;
    const prev = pointer;
    pointer = { x: e.clientX, y: e.clientY, t: clock, touch: false };
    play();
    if (press && Math.hypot(pointer.x - press.x, pointer.y - press.y) > 8) press.moved = true;
    if (!onBody(pointer)) {
      if (hover) endPet();
      return;
    }
    // stroked: leans into it, eyes closed happily, purrs
    if (!hover) {
      energy = 1;
      expression = "happy";
      go(purr.to(1, tween(250)));
    }
    hover = { x: pointer.x, y: pointer.y, t: clock };
    if (prev) go(lean.to(clamp((pointer.x - prev.x) * 0.8, -12, 12), spring(0.6, 300)));
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    if (!on) return;
    const at = { x: e.clientX, y: e.clientY, t: clock, touch: e.pointerType === "touch" };
    play();
    if (onBody(at)) {
      // anticipation: a small give under the finger
      press = { id: e.pointerId, x: at.x, y: at.y, t: clock, squished: false, moved: false };
      go(stretch.to(-0.05, spring(0.7, 600)));
      return;
    }
    if (at.touch) pointer = at;   // on a touch screen it hops to where you tap
  }, { passive: true });

  const release = (e) => {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    if (p.squished) {
      act(async () => {
        go(stretch.to(0, spring(0.28, 420)));
        await hopOnce(0.6);
      });
    } else {
      go(stretch.to(0, spring(0.4, 500)));
      if (e.type === "pointerup" && !p.moved) tapped();
    }
  };
  window.addEventListener("pointerup", release, { passive: true });
  window.addEventListener("pointercancel", release, { passive: true });

  // the cursor left the window: it looks after it for a moment
  window.addEventListener("pointerout", (e) => {
    if (!on || e.relatedTarget || !pointer || pointer.touch) return;
    const gone = { x: clamp((pointer.x - pos.x) / (2 * s), -1, 1), y: clamp((pointer.y - pos.y) / (2 * s), -1, 1) * 0.6 };
    pointer = null;
    if (hover) endPet();
    act(async () => {
      lookTarget = gone;
      await feel("curious", 1400);
      lookTarget = ZERO;
    });
  }, { passive: true });

  // it looks the way you scroll
  let scrolled = view.scrollTop;
  view.addEventListener("scroll", () => {
    const d = view.scrollTop - scrolled;
    scrolled = view.scrollTop;
    if (!on || Math.abs(d) < 2) return;
    play();
    scrollLook = { y: Math.sign(d) * 0.85, until: clock + 0.6 };
  }, { passive: true });

  window.addEventListener("resize", () => { if (on) size(); });
  document.addEventListener("visibilitychange", wake);
  screen.orientation?.addEventListener?.("change", () => { if (on && ready) act(fright); });

  function reset() {
    gen++;
    timers.length = 0;
    for (const a of anims) a.reset();   // whatever waited on them is simply forgotten
    busy = lockGaze = 0;
    mood = "calm";
    expression = null;
    asleep = ready = chasing = trotting = false;
    energy = 0.6;
    lastPlay = clock;
    pointer = hover = press = scrollLook = null;
    vel = { x: 0, y: 0 };
    ran = phase = amp = air = travelLean = liftPx = leapLift = 0;
    leapFrom = leapTo = null;
    room = 1;
    still = false;
    seat = null;
    if (logo) logo.style.visibility = "";
    lookTarget = ZERO;
    taps.length = 0;
    nextBlink = clock + rand(1, 3);
    nextGlance = clock + 1;
    nextIdle = clock + 4;
    nextNap = clock;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    body.hidden = true;
  }

  // Every visit it starts out as the face in the logo on the cover (the logo is Dot, in the
  // murmur). Once the cover has landed, the canvas takes the logo's face over exactly: same
  // size, same red, eyes looking the same way. Then the logo blinks, looks down at the page,
  // crouches and jumps out, shrinking to its own size and turning from red to ink on the way
  // down, lands below the cover and says hello.
  async function enter(landed) {
    reset();
    on = true;
    size();
    wake();
    const g = gen;
    await landed;   // the cover morphing in from the home screen
    const tile = view.querySelector(".detail-tile");
    await Promise.all(tile.getAnimations().map((a) => a.finished.catch(() => {})));   // or fading in
    if (g !== gen) return;
    const disc = logo?.querySelector("circle");
    if (!disc?.getBoundingClientRect().width) {
      pos = bounds({ x: w / 2, y: h / 2 });
      await act(async () => {
        await appear.to(1, spring(0.55, 220));
        await greet();
      });
      if (g === gen) ready = true;
      return;
    }
    seat = disc;
    still = true;
    tint.snap(1);
    alive.snap(0);
    appear.snap(1);
    gazeX.snap(LOGO_LOOK.x);
    gazeY.snap(LOGO_LOOK.y);
    nextBlink = clock + 4;
    move(0);
    room = Math.max(1, big.v);
    fit();
    place();
    draw();
    drawnAt = clock;
    logo.style.visibility = "hidden";   // in the same frame as the first drawing, so nothing flickers
    await act(async () => {
      await wait(280);
      go(alive.to(1, tween(900)));   // starts breathing
      await blinkOnce(90, 30, 150);
      // looks down at where it will land
      const cover = view.querySelector(".detail-tile .cover").getBoundingClientRect();
      const landing = bounds({ x: cover.left + cover.width / 2, y: cover.bottom + s * 0.75 });
      const dx = landing.x - pos.x, dy = landing.y - pos.y, d = Math.hypot(dx, dy) || 1;
      still = false;
      lockGaze++;
      lookTarget = { x: (dx / d) * 0.8, y: (dy / d) * 0.8 };
      await wait(380);
      await stretch.to(-0.14, spring(0.7, 380));   // crouches
      splash();
      go(stretch.to(0.1, spring(0.6, 300)));       // and springs up
      const flight = 640;
      seat = null;
      go(big.to(1, tween(flight * 0.9, bezier(0.45, 0, 0.55, 1))));
      go((async () => { await wait(flight * 0.25); await tint.to(0, tween(flight * 0.7)); })());
      await leap(landing, flight, s * 0.9);
      go(stretch.to(0, spring(0.35, 260)));
      go((async () => { hop.snap(-0.5); await hop.to(0, spring(0.38, 520)); })());   // lands with a squash
      lockGaze--;
      lookTarget = ZERO;
      await wait(400);
      await greet();
    });
    if (g === gen) ready = true;
  }

  return { enter };
}
