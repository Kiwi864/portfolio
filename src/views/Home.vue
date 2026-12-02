<script setup>
// Jedna dlhá rolovacia stránka v štýle oryks: biela, obrovský lowercase
// Bricolage Grotesque, zvýrazňovač, polaroidy, Caveat, pastelové karty,
// stohujúci sa balík farebných projektových kariet a čierna päta.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { designProjects, frontendProjects } from '../data/designProjects'
import { swooshNavigate } from '../transition'
import mePhoto from '../assets/me.jpg'
import pocaPhoto from '../assets/pocapaca-photo.png'
import pocaMascot from '../assets/pocapaca-mascot.png'

// ── projekty: spoj dizajn + kód do jedného balíka, zorad podľa roka ─────
const palette = [
  { bg: '#2b00ff', dark: true },
  { bg: '#26d36c', dark: false },
  { bg: '#ffd23f', dark: false },
  { bg: '#151617', dark: true },
  { bg: '#b9aef2', dark: false },
  { bg: '#ff6a3d', dark: true },
  { bg: '#e7f8ee', dark: false },
]

const projects = [
  ...frontendProjects.map((p) => ({
    key: p.slug,
    type: 'code',
    year: p.year,
    title: p.title,
    subtitle: p.stack.slice(0, 3).join('  ·  '),
    desc: p.note,
    url: p.url,
    metric: p.metric,
    cover: p.cover || null,
    coverPos: p.coverPos,
    coverLight: p.coverLight,
  })),
  ...designProjects.map((p) => ({
    key: p.slug,
    type: 'design',
    year: p.year,
    title: p.title,
    subtitle: p.kind,
    desc: p.summary,
    cover: p.heroCover || p.cover,
    coverPos: p.coverPos,
    coverVideo: p.coverVideo,
    tint: p.tint,
    dark: p.dark,
    phone: p.phone,
    features: p.features || [],
  })),
].sort((a, b) => Number(b.year) - Number(a.year))

// bento rozloženie — rôzne veľkosti dlaždíc (stĺpce × riadky z 6-stĺpcovej mriežky)
// poradie: Medium, Kocky, Workspace, Murmur, Kiwi, Coffee, Motion
const layout = [
  { col: 4, row: 2 }, // Medium — flagship
  { col: 2, row: 2 }, // Kocky — vysoká
  { col: 3, row: 1 }, // Workspace
  { col: 3, row: 2 }, // Murmur — prominentná (spoluzaložený produkt)
  { col: 3, row: 1 }, // Kiwi
  { col: 3, row: 1 }, // Coffee
  { col: 3, row: 1 }, // Motion
]
const tileAt = (i) => layout[i] || { col: 2, row: 1 }

// ── hero nástup ─────────────────────────────────────────────────────────
const ready = ref(false)
onMounted(() => requestAnimationFrame(() => (ready.value = true)))

// ── detail projektu (panel v štýle „how it works") ─────────────────────
const router = useRouter()
const detail = ref(null)
function openProject(p) {
  // Murmur má vlastnú stránku — otvor ju červeným swooshom
  if (p.key === 'murmur') {
    swooshNavigate(router, '/murmur')
    return
  }
  openDetail(p)
}
function openDetail(p) {
  if (!p.features || !p.features.length) return
  detail.value = p
}
function closeDetail() {
  detail.value = null
}

// ── zväčšenie jedného obrázka (lightbox nad detailom) ──────────────────
const lb = ref({ open: false, images: [], i: 0 })
function openLb(images, i) {
  lb.value = { open: true, images, i }
}
function closeLb() {
  lb.value.open = false
}
function stepLb(d) {
  const n = lb.value.images.length
  lb.value.i = (lb.value.i + d + n) % n
}
function onKey(e) {
  if (lb.value.open) {
    if (e.key === 'Escape') closeLb()
    else if (e.key === 'ArrowRight') stepLb(1)
    else if (e.key === 'ArrowLeft') stepLb(-1)
    return
  }
  if (detail.value && e.key === 'Escape') closeDetail()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const approach = [
  { k: 'počúvam', bg: 'var(--butter)', body: 'Skôr než navrhujem, chcem rozumieť. Moja najväčšia sila je pochopiť, čo ľudia naozaj potrebujú.' },
  { k: 'zjednodušujem', bg: 'var(--mint)', body: 'Dobrý dizajn je väčšinou škrtanie. Spravím priveľa, potom odrežem všetko, čo nie je nutné — a potom ešte jednu vec.' },
  { k: 'dotiahnem', bg: 'var(--lav)', body: 'Navrhnúť nestačí. To, čo nakreslím, aj postavím — prístupné a dotiahnuté až po detaily, ktoré si nikto nevšimne, kým nechýbajú.' },
]

// ── pripnuté sekcie: pozadie stojí, obsah sa mení pri scrollovaní ──
const pinEl = ref(null)      // „ako pracujem" — kroky
const activeStep = ref(0)
const flipEl = ref(null)     // „ocenenia" — karta sa otáča nabok
const flipProgress = ref(0)  // 0 = predná strana, 1 = otočená (zadná)

function progressOf(el) {
  const total = el.offsetHeight - window.innerHeight
  const scrolled = Math.min(Math.max(-el.getBoundingClientRect().top, 0), total)
  return total > 0 ? scrolled / total : 0
}
function onPinScroll() {
  if (pinEl.value) {
    const p = progressOf(pinEl.value)
    activeStep.value = Math.min(approach.length - 1, Math.floor(p * approach.length))
  }
  if (flipEl.value) {
    flipProgress.value = progressOf(flipEl.value)
  }
}
onMounted(() => {
  window.addEventListener('scroll', onPinScroll, { passive: true })
  onPinScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onPinScroll))

const awards = [
  { medal: '🥇', place: '1. miesto', title: 'Najlepší projekt', note: 'Webovka inšpirovaná Medium.com — šesť mesiacov práce s kolegom.' },
  { medal: '🥈', place: '2. miesto', title: 'PocaPaca ideatón', note: 'Ako premeniť návštevníka appky na vracajúceho sa zákazníka.' },
]
const experience = [
  { date: 'sep 2026 — teraz', role: 'Dizajnérska stáž', org: 'Skyro — stredná škola AI & IT', meta: 'Bratislava · hybrid' },
  { date: 'júl 2026', role: 'Koordinátor aktivít', org: 'Hemisféra', meta: 'Bratislava · na mieste' },
  { date: 'mar 2026', role: 'Vedenie tímu', org: '12-členný tím · týždňová súťaž', meta: 'komunikácia, vedenie, rozhodovanie pod tlakom' },
  { date: '2026', role: 'Web development', org: 'Medium.com klon · 6 mesiacov', meta: 'ocenenie za najlepší projekt' },
]
const skills = [
  { name: 'Vue / Tailwind', dots: 4 },
  { name: 'UI/UX dizajn', dots: 2 },
  { name: 'Komunikácia', dots: 3 },
  { name: 'Figma', dots: 4 },
]
const languages = [
  { name: 'Angličtina', level: 'B2', dots: 4 },
  { name: 'Nemčina', level: 'A2', dots: 2 },
]
</script>

<template>
  <div class="page" id="top">
    <!-- NAV -->
    <header class="nav">
      <div class="nav__bar">
        <a href="#top" class="nav__name">Samuel Tamaš</a>
        <nav class="nav__links">
          <a href="#kto">Kto som</a>
          <a href="#praca">Práca</a>
          <a href="#cesta">Cesta</a>
          <a href="#pristup">Prístup</a>
        </nav>
        <a href="mailto:samco.tamas@gmail.com" class="nav__cta">Kontakt</a>
      </div>
    </header>

    <!-- HERO -->
    <section class="hero" :class="{ 'is-ready': ready }">
      <div class="hero__left">
        <p class="hero__ey">Dizajnér &amp; frontend vývojár · Skyro</p>
        <h1 class="hero__name">Samuel<br />Tamaš</h1>
        <p class="hero__lede">
          Mám 16. Nevnímam dizajn a kód ako dva svety — je to
          <mark class="hl hl--y">jedno remeslo</mark>, len z dvoch strán.
          Navrhnem rozhranie a potom ho aj <mark class="hl hl--g">postavím</mark>.
        </p>
        <div class="hero__row">
          <a href="#praca" class="btn btn--dark">Pozri prácu <span aria-hidden="true">↓</span></a>
          <a href="mailto:samco.tamas@gmail.com" class="btn btn--out">Napíš mi</a>
        </div>
      </div>

      <div class="hero__right">
        <span class="sticker" aria-hidden="true">ahoj!</span>
        <figure class="polaroid">
          <div class="polaroid__photo">
            <img :src="mePhoto" alt="Samuel Tamaš" class="polaroid__img" />
          </div>
          <figcaption class="polaroid__cap">to som ja</figcaption>
        </figure>
      </div>
    </section>

    <!-- STATEMENT -->
    <section class="stmt">
      <p class="stmt__text">
        Nenavrhujem len to, ako veci <mark class="hl hl--y">vyzerajú</mark> —
        ale aj to, ako <mark class="hl hl--g">fungujú</mark>.
        <span class="stmt__dim">A potom to aj postavím, až po detaily.</span>
      </p>
      <svg class="stmt__squig" viewBox="0 0 120 20" aria-hidden="true"><path d="M2 12 Q 17 2 32 12 T 62 12 T 92 12 T 118 12" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/></svg>
    </section>

    <!-- KTO SOM -->
    <section class="kto" id="kto">
      <div class="kto__head">
        <h2 class="h-lg">kto som</h2>
        <svg class="sparkle" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="var(--yellow)"/></svg>
      </div>
      <div class="kto__body">
        <p>
          Som dizajnér a frontend vývojár. Bavia ma digitálne produkty, ktoré sú
          funkčné <em>aj</em> vizuálne výrazné — a moja najväčšia sila je počúvať:
          pochopiť, čo ľudia potrebujú, a premeniť to na niečo zmysluplné.
        </p>
        <p>
          Spájam dizajn, technológie a ľudí. To, čo navrhnem, aj postavím — od
          prvého skicu vo Figme až po nasadený frontend. Programujem od malička
          a teraz to spájam s dizajnom na Skyro.
        </p>
      </div>
    </section>

    <!-- PRÁCA: stohujúci sa balík kariet -->
    <section class="work" id="praca">
      <div class="work__head">
        <h2 class="h-lg">moja práca</h2>
        <p class="work__sub">Dizajn aj kód, namiešané dokopy. Čo má odkaz, žije na webe.</p>
      </div>

      <div class="bento">
        <component
          :is="p.url ? 'a' : 'button'"
          v-for="(p, i) in projects"
          :key="p.key"
          class="tile"
          :class="{
            'tile--img': p.cover || p.coverVideo,
            'tile--light': p.coverLight,
            'tile--dark': (p.type === 'code' && palette[i % palette.length].dark) || p.dark,
            'tile--lg': tileAt(i).col >= 4 || tileAt(i).row >= 2,
          }"
          :style="{
            '--pc': p.type === 'design' ? (p.tint || 'var(--bg-2)') : palette[i % palette.length].bg,
            'gridColumn': `span ${tileAt(i).col}`,
            'gridRow': `span ${tileAt(i).row}`,
          }"
          :href="p.url || null"
          :target="p.url ? '_blank' : null"
          :rel="p.url ? 'noopener noreferrer' : null"
          :type="p.url ? null : 'button'"
          @click="!p.url && openProject(p)"
        >
          <!-- obrázkové dlaždice (dizajn) -->
          <template v-if="p.cover || p.coverVideo">
            <video v-if="p.coverVideo" class="tile__bg" :poster="p.cover" autoplay loop muted playsinline>
              <source :src="p.coverVideo" type="video/mp4" />
            </video>
            <img v-else class="tile__bg" :src="p.cover" :alt="`${p.title} — ukážka`" loading="lazy" :style="p.coverPos ? { objectPosition: p.coverPos } : null" />
            <div class="tile__veil"></div>
          </template>

          <div class="tile__top">
            <span class="tile__date">{{ p.year }}</span>
            <span class="tile__tag">{{ p.type === 'code' ? 'live ↗' : 'detail →' }}</span>
          </div>

          <div class="tile__foot">
            <h3 class="tile__title">{{ p.title }}</h3>
            <p class="tile__sub">{{ p.subtitle }}</p>
            <p v-if="tileAt(i).row >= 2" class="tile__desc">{{ p.desc }}</p>
          </div>
        </component>
      </div>
    </section>

    <!-- PRÍSTUP — pripnutá sekcia -->
    <section class="appr" id="pristup" ref="pinEl">
      <div class="appr__stage" :style="{ '--c': approach[activeStep].bg }">
        <div class="appr__inner">
          <div class="appr__head">
            <h2 class="h-lg">ako pracujem</h2>
            <span class="appr__count">{{ String(activeStep + 1).padStart(2, '0') }} — {{ String(approach.length).padStart(2, '0') }}</span>
          </div>
          <div class="appr__steps">
            <article
              v-for="(a, i) in approach"
              :key="a.k"
              class="pstep"
              :class="{ 'is-active': i === activeStep }"
            >
              <h3 class="pstep__k">{{ a.k }}</h3>
              <p class="pstep__body">{{ a.body }}</p>
            </article>
          </div>
          <div class="appr__dots" aria-hidden="true">
            <i v-for="(a, i) in approach" :key="a.k" :class="{ on: i === activeStep }"></i>
          </div>
        </div>
      </div>
    </section>

    <!-- STAT — pripnutý flipcard -->
    <section class="stat" ref="flipEl">
      <div class="stat__stage">
        <div class="flip" :style="{ transform: `rotateY(${flipProgress * 180}deg)` }">
          <article class="flip__face flip__front">
            <span class="stat__ey">{{ awards[0].place }}</span>
            <p class="stat__big">{{ awards[0].title }}</p>
            <p class="stat__note">{{ awards[0].note }}</p>
            <svg class="stat__squig" viewBox="0 0 140 24" aria-hidden="true"><path d="M3 14 Q 20 2 38 14 T 74 14 T 110 14 T 137 10" fill="none" stroke="#151617" stroke-width="3" stroke-linecap="round"/></svg>
          </article>
          <article class="flip__face flip__back">
            <div class="poca">
              <div class="poca__text">
                <span class="stat__ey">{{ awards[1].place }}</span>
                <p class="stat__big">{{ awards[1].title }}</p>
                <p class="stat__note">{{ awards[1].note }}</p>
                <svg class="stat__squig" viewBox="0 0 140 24" aria-hidden="true"><path d="M3 14 Q 20 2 38 14 T 74 14 T 110 14 T 137 10" fill="none" stroke="#151617" stroke-width="3" stroke-linecap="round"/></svg>
              </div>
              <figure class="poca__photo">
                <div class="poca__frame">
                  <img :src="pocaPhoto" alt="Samuel s CEO PocaPaca" class="poca__img" />
                  <img :src="pocaMascot" alt="" class="poca__mascot" />
                </div>
                <figcaption class="poca__cap">poca paca · 2. miesto</figcaption>

                <!-- vpravo hore stojaci = CEO → bublina dole-vľavo, šípka hore-doprava k nemu -->
                <span class="ann ann--right">
                  <span class="ann__bubble">CEO Poca Paca</span>
                  <svg class="ann__arr" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M5 42 C 26 38 36 29 41 9" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
                    <path d="M41 9 L30 9 M41 9 L40 20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>

                <!-- vľavo sediaci = ja → bublina, šípka smeruje doprava k nemu -->
                <span class="ann ann--left">
                  <span class="ann__bubble">to som ja</span>
                  <svg class="ann__arr" viewBox="0 0 48 40" aria-hidden="true">
                    <path d="M4 20 C 16 12 30 12 43 20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
                    <path d="M43 20 L34 13 M43 20 L34 27" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </figure>
            </div>
          </article>
        </div>
        <div class="flip__dots" aria-hidden="true">
          <i :class="{ on: flipProgress < 0.5 }"></i>
          <i :class="{ on: flipProgress >= 0.5 }"></i>
        </div>
      </div>
    </section>

    <!-- CESTA -->
    <section class="cv" id="cesta">
      <h2 class="h-lg">cesta sem</h2>
      <div class="cv__grid">
        <div class="cv__exp">
          <article v-for="e in experience" :key="e.role" class="row">
            <span class="row__date">{{ e.date }}</span>
            <div class="row__body">
              <h3 class="row__role">{{ e.role }}</h3>
              <p class="row__org">{{ e.org }}</p>
              <p class="row__meta">{{ e.meta }}</p>
            </div>
          </article>
        </div>

        <aside class="cv__side">
          <div class="panel">
            <h3 class="panel__h">zručnosti</h3>
            <ul>
              <li v-for="s in skills" :key="s.name" class="meter">
                <span>{{ s.name }}</span>
                <span class="dots" aria-hidden="true">
                  <i v-for="n in 4" :key="n" :class="{ on: n <= s.dots }"></i>
                </span>
              </li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel__h">jazyky</h3>
            <ul>
              <li v-for="l in languages" :key="l.name" class="meter">
                <span>{{ l.name }} <em>{{ l.level }}</em></span>
                <span class="dots" aria-hidden="true">
                  <i v-for="n in 4" :key="n" :class="{ on: n <= l.dots }"></i>
                </span>
              </li>
            </ul>
          </div>
          <div class="panel panel--edu">
            <h3 class="panel__h">vzdelanie</h3>
            <p class="panel__edu">2025 – 2029 · Stredná škola IT a umelej inteligencie — Skyro</p>
          </div>
        </aside>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="foot" id="kontakt">
      <p class="foot__hand">máš nápad?</p>
      <h2 class="foot__big">poďme ho postaviť</h2>
      <a class="foot__mail" href="mailto:samco.tamas@gmail.com">samco.tamas@gmail.com</a>
      <div class="foot__links">
        <a href="https://www.linkedin.com/in/samuel-tama%C5%A1-5a5690356/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="https://github.com/Kiwi864" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="mailto:samco.tamas@gmail.com">Email</a>
      </div>
      <p class="foot__sig">© 2026 Samuel Tamaš · dizajn &amp; kód</p>
    </footer>

    <!-- DETAIL PROJEKTU -->
    <div v-if="detail" class="sheet" @click.self="closeDetail">
      <div class="sheet__inner">
        <button class="sheet__close" type="button" @click="closeDetail" aria-label="Zavrieť">✕</button>

        <header class="sheet__head">
          <div class="sheet__meta">
            <span class="sheet__year">{{ detail.year }}</span>
            <span class="sheet__kind">{{ detail.subtitle }}</span>
          </div>
          <h2 class="sheet__title">{{ detail.title }}</h2>
          <p class="sheet__summary">{{ detail.desc }}</p>
          <ul v-if="detail.tags" class="sheet__tags">
            <li v-for="t in detail.tags" :key="t">{{ t }}</li>
          </ul>
        </header>

        <div class="feats">
          <article
            v-for="(f, fi) in detail.features"
            :key="fi"
            class="feat"
            :class="{ 'feat--rev': fi % 2 === 1 }"
          >
            <button
              class="feat__media"
              :class="{ 'feat__media--phone': detail.phone }"
              :style="{ '--tint': detail.tint }"
              type="button"
              @click="!f.video && openLb(detail.features.filter((x) => !x.video), detail.features.filter((x) => !x.video).indexOf(f))"
              :aria-label="f.video ? f.title : `Zväčšiť: ${f.title}`"
            >
              <video v-if="f.video" :poster="f.img" autoplay loop muted playsinline>
                <source :src="f.video" type="video/mp4" />
              </video>
              <img v-else :src="f.img" :alt="f.title" loading="lazy" />
            </button>
            <div class="feat__text">
              <h3 class="feat__title">{{ f.title }}</h3>
              <p class="feat__body">{{ f.body }}</p>
            </div>
          </article>
        </div>
      </div>
    </div>

    <!-- LIGHTBOX (zväčšenie) -->
    <div v-if="lb.open" class="lbx" @click.self="closeLb">
      <button class="lbx__close" type="button" @click="closeLb" aria-label="Zavrieť">✕</button>
      <button class="lbx__nav lbx__nav--prev" type="button" @click="stepLb(-1)" aria-label="Predošlé">←</button>
      <figure class="lbx__fig">
        <img :src="lb.images[lb.i].img" :alt="lb.images[lb.i].title" />
        <figcaption>{{ lb.images[lb.i].title }} · {{ lb.i + 1 }} / {{ lb.images.length }}</figcaption>
      </figure>
      <button class="lbx__nav lbx__nav--next" type="button" @click="stepLb(1)" aria-label="Ďalšie">→</button>
    </div>
  </div>
</template>

<style scoped>
.page { overflow-x: clip; }
.page > section,
.page > header,
.page > footer { padding-inline: var(--gutter); }
.page section[id],
.page footer[id] { scroll-margin-top: 5.5rem; }

/* spoločné */
.h-lg {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(2.6rem, 8vw, 6rem);
  line-height: 0.92;
  letter-spacing: -0.03em;
  text-transform: lowercase;
}
mark.hl {
  padding: 0.05em 0.18em;
  border-radius: 6px;
  color: var(--ink);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}
mark.hl--y { background: var(--yellow); }
mark.hl--g { background: var(--green); }

/* ── NAV ─────────────────────────────────────────── */
.nav {
  position: sticky;
  top: 0.75rem;
  z-index: 30;
  padding-top: 0.75rem;
}
.nav__bar {
  max-width: var(--maxw);
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 0.6rem 0.55rem 1.4rem;
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  backdrop-filter: blur(10px);
  border: 1px solid var(--line);
  border-radius: 999px;
  box-shadow: 0 10px 30px -22px rgba(0, 0, 0, 0.4);
}
.nav__name { font-family: var(--display); font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; }
.nav__links { display: flex; gap: 1.5rem; font-size: 0.95rem; }
.nav__links a { color: var(--muted); transition: color 0.18s; }
.nav__links a:hover { color: var(--ink); }
.nav__cta {
  font-weight: 600;
  font-size: 0.92rem;
  padding: 0.6rem 1.3rem;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  transition: background 0.2s;
}
.nav__cta:hover { background: var(--blue); }

/* ── HERO ────────────────────────────────────────── */
.hero {
  max-width: var(--maxw);
  margin: 0.75rem auto 0;
  background: var(--bg-2);
  border-radius: var(--radius);
  padding: clamp(1.75rem, 4vw, 3.5rem);
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: center;
}
/* preváž gutter z `.page > section`, nech karta má svoj plný vnútorný okraj */
.page > section.hero { padding-inline: clamp(1.75rem, 4vw, 3.5rem); }
.hero__ey { font-weight: 600; color: var(--muted); font-size: 0.98rem; }
.hero__name {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(3.5rem, 11vw, 9rem);
  line-height: 0.86;
  letter-spacing: -0.045em;
  margin-top: 0.6rem;
}
.hero__lede {
  margin-top: clamp(1.1rem, 2.5vw, 1.75rem);
  max-width: 34ch;
  font-size: clamp(1.1rem, 1.7vw, 1.35rem);
  line-height: 1.45;
  color: var(--ink-2);
}
.hero__row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem; }
.btn {
  font-weight: 600;
  font-size: 1rem;
  padding: 0.8rem 1.6rem;
  border-radius: 999px;
  transition: transform 0.18s, background 0.2s, color 0.2s, border-color 0.2s;
}
.btn--dark { background: var(--ink); color: #fff; }
.btn--dark:hover { background: var(--blue); transform: translateY(-2px); }
.btn--out { border: 1.5px solid var(--ink); }
.btn--out:hover { background: var(--ink); color: #fff; transform: translateY(-2px); }

/* polaroid + sticker */
.hero__right { position: relative; display: grid; place-items: center; }
.polaroid {
  background: #fff;
  padding: 0.85rem 0.85rem 0.5rem;
  border-radius: 6px;
  box-shadow: 0 24px 50px -24px rgba(0, 0, 0, 0.45);
  transform: rotate(3deg);
  width: min(78%, 320px);
}
.polaroid__photo {
  aspect-ratio: 4 / 5;
  border-radius: 3px;
  display: grid;
  place-items: center;
  background:
    repeating-linear-gradient(45deg, #ececf0 0 12px, #e4e4ea 12px 24px);
  color: var(--muted);
}
.polaroid__ph { font-family: var(--hand); font-size: 1.5rem; text-align: center; line-height: 1.1; }
.polaroid__img { width: 100%; height: 100%; object-fit: cover; }
.polaroid__cap { font-family: var(--hand); font-size: 1.7rem; text-align: center; padding: 0.5rem 0 0.2rem; color: var(--ink); }
.sticker {
  position: absolute;
  top: -0.5rem;
  right: 1.5rem;
  z-index: 2;
  font-family: var(--hand);
  font-weight: 700;
  font-size: 1.5rem;
  background: var(--yellow);
  color: var(--ink);
  padding: 0.5rem 1.1rem;
  border-radius: 999px;
  transform: rotate(-8deg);
  box-shadow: 0 10px 20px -12px rgba(0, 0, 0, 0.4);
}

/* reveal */
.hero__left > *, .hero__right { opacity: 0; transform: translateY(18px); }
.hero.is-ready .hero__left > *,
.hero.is-ready .hero__right {
  opacity: 1; transform: none;
  transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.hero.is-ready .hero__name { transition-delay: 0.06s; }
.hero.is-ready .hero__lede { transition-delay: 0.12s; }
.hero.is-ready .hero__row { transition-delay: 0.18s; }
.hero.is-ready .hero__right { transition-delay: 0.1s; }

/* ── STATEMENT ───────────────────────────────────── */
.stmt {
  max-width: var(--maxw);
  margin-inline: auto;
  padding-block: clamp(4rem, 11vw, 9rem) clamp(2rem, 5vw, 3.5rem);
}
.stmt__text {
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(2rem, 5.6vw, 4.5rem);
  line-height: 1.04;
  letter-spacing: -0.03em;
  max-width: 18ch;
}
.stmt__dim { color: var(--muted); }
.stmt__squig { width: clamp(90px, 14vw, 150px); margin-top: 1.5rem; display: block; }

/* ── KTO SOM ─────────────────────────────────────── */
.kto {
  max-width: var(--maxw);
  margin-inline: auto;
  padding-block: clamp(2rem, 5vw, 4rem);
  border-top: 1px solid var(--line);
}
.kto__head { display: flex; align-items: flex-start; gap: 1rem; }
.sparkle { width: clamp(28px, 4vw, 44px); flex: none; margin-top: 0.4rem; }
.kto__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  margin-top: clamp(1.5rem, 3vw, 2.5rem);
  max-width: 70ch;
  font-size: clamp(1.05rem, 1.5vw, 1.2rem);
  line-height: 1.6;
  color: var(--ink-2);
}
.kto__body em { font-style: normal; background: var(--yellow); padding: 0 0.15em; border-radius: 4px; color: var(--ink); }

/* ── PRÁCA: deck ─────────────────────────────────── */
.work {
  max-width: var(--maxw);
  margin-inline: auto;
  padding-block: clamp(3rem, 7vw, 5rem);
}
.work__sub { margin-top: 0.9rem; color: var(--muted); font-size: 1.1rem; }

.bento {
  margin-top: clamp(1.5rem, 4vw, 2.5rem);
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  grid-auto-rows: clamp(150px, 15vw, 200px);
  grid-auto-flow: dense;
  gap: 0.9rem;
}
.tile {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  text-align: left;
  color: var(--ink);
  background: var(--pc, var(--bg-2));
  border-radius: var(--radius);
  padding: clamp(1.1rem, 2vw, 1.6rem);
  overflow: hidden;
  isolation: isolate;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.tile:hover { transform: translateY(-4px); box-shadow: 0 24px 44px -26px rgba(0, 0, 0, 0.45); }
.tile--dark { color: #fff; }
.tile--img { color: #fff; }
/* svetlá (krémová) karta — čierny text a svetlý závoj */
.tile--img.tile--light { color: var(--ink); }
.tile--img.tile--light .tile__veil {
  background: linear-gradient(180deg, transparent 45%, rgba(246, 244, 239, 0.9) 100%);
}
.tile--img.tile--light .tile__date { background: rgba(0, 0, 0, 0.1); color: var(--ink); }

/* obrázkové pozadie + závoj pre čitateľnosť */
.tile__bg {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.tile:hover .tile__bg { transform: scale(1.05); }
.tile__veil {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.1) 0%, transparent 35%, rgba(0, 0, 0, 0.72) 100%);
}

.tile__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.tile__date,
.tile__tag {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
}
.tile__date { background: rgba(255, 255, 255, 0.22); backdrop-filter: blur(3px); }
.tile--dark .tile__date,
.tile--img .tile__date { color: #fff; }
.tile:not(.tile--dark):not(.tile--img) .tile__date { background: rgba(0, 0, 0, 0.1); }
.tile__tag { border: 1px solid currentColor; opacity: 0.8; }

.tile__title {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(1.4rem, 2.6vw, 2.2rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
}
.tile--lg .tile__title { font-size: clamp(2.2rem, 4.5vw, 3.6rem); }
.tile__sub { margin-top: 0.4rem; font-weight: 600; opacity: 0.82; font-size: 0.9rem; }
.tile__desc { margin-top: 0.9rem; max-width: 42ch; line-height: 1.5; opacity: 0.9; font-size: 0.98rem; }

/* ── PRÍSTUP — pripnutá, scroll riadi kroky ──────── */
.appr {
  position: relative;
  max-width: var(--maxw);
  margin-inline: auto;
  height: 320vh;            /* dĺžka scrollovania cez pripnutú sekciu */
  padding-block: 0;
}
.appr__stage {
  position: sticky;
  top: 5.25rem;                                 /* pod sticky navigáciou */
  height: calc(100svh - 6.75rem);               /* vzduch hore aj dole */
  display: flex;
  border-radius: var(--radius);
  background: var(--c, var(--bg-2));
  transition: background 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);
  overflow: hidden;
}
.appr__inner {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: clamp(1.75rem, 4.5vw, 4rem);
}
.appr__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  flex: none;
}
/* podnadpis sekcie — rovnaké písmo, menšie a jemnejšie než veľké slovo kroku */
.appr__head .h-lg {
  font-size: clamp(1.75rem, 3.5vw, 2.75rem);
  font-weight: 700;
  opacity: 0.5;
}
.appr__count {
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(0.95rem, 2vw, 1.4rem);
  letter-spacing: 0.04em;
  color: var(--ink);
  opacity: 0.55;
  white-space: nowrap;
}
.appr__steps {
  position: relative;
  display: grid;
  align-content: center;                        /* kroky na stred panelu */
  flex: 1;
  min-height: 0;
  padding-block: clamp(1.5rem, 4vw, 3rem);
}
.pstep {
  grid-area: 1 / 1;
  max-width: min(42ch, 100%);
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.5s ease, transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);
  pointer-events: none;
}
.pstep.is-active {
  opacity: 1;
  transform: none;
  pointer-events: auto;
}
.pstep__k {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(2.6rem, 9vw, 7rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
}
.pstep__body {
  margin-top: clamp(1rem, 2.5vw, 1.75rem);
  max-width: 38ch;
  font-size: clamp(1.1rem, 2vw, 1.6rem);
  line-height: 1.5;
  color: var(--ink-2);
}
.appr__dots {
  display: flex;
  gap: 10px;
  flex: none;
}
.appr__dots i {
  width: 38px;
  height: 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.16);
  transition: background 0.4s ease, width 0.4s ease;
}
.appr__dots i.on { background: var(--ink); width: 54px; }

/* ── STAT ────────────────────────────────────────── */
/* tall pripnutý kontajner — karta sa v ňom otáča nabok */
.stat {
  position: relative;
  height: 220vh;
  margin-block: clamp(2rem, 5vw, 3.5rem);
}
.page > section.stat { margin-inline: var(--gutter); padding-inline: 0; }
.stat__stage {
  position: sticky;
  top: 5.25rem;
  height: calc(100svh - 6.75rem);
  perspective: 2000px;
  display: grid;
}
.flip {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
}
.flip__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: var(--lav-solid);
  border-radius: var(--radius);
  padding: clamp(2rem, 6vw, 4.5rem);
}
.flip__back { transform: rotateY(180deg); }

.stat__ey {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #3a2d6b;
}
.stat__medal { font-size: 1.4rem; line-height: 1; }
.stat__big {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(2.4rem, 7vw, 5.5rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  margin-top: 1rem;
  color: var(--ink);
}
.stat__note { margin-top: 1.25rem; max-width: 42ch; font-size: 1.15rem; line-height: 1.5; color: #2b2550; }
.stat__squig { width: clamp(110px, 16vw, 170px); margin-top: 1.5rem; display: block; }

/* zadná strana: text + fotka s maskotom, ktorý vyskakuje z rámu */
.poca {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  align-items: center;
  width: 100%;
  height: 100%;
}
/* polaroid rám */
.poca__photo {
  position: relative;
  margin: 0;
  justify-self: center;
  width: min(100%, 440px);
  background: #fff;
  padding: 0.9rem 0.9rem 0.5rem;
  border-radius: 6px;
  box-shadow: 0 28px 55px -24px rgba(0, 0, 0, 0.5);
  transform: rotate(-3deg);
}
.poca__frame {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: visible;              /* nech maskot môže pretekať cez okraj */
}
.poca__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 3px;
  display: block;
}
.poca__cap {
  font-family: var(--hand);
  font-size: 1.6rem;
  text-align: center;
  padding: 0.4rem 0 0.1rem;
  color: var(--ink);
}
.poca__mascot {
  position: absolute;
  top: -18%;
  right: -9%;
  width: clamp(96px, 26%, 200px);
  transform: rotate(7deg);
  filter: drop-shadow(0 16px 20px rgba(0, 0, 0, 0.3));
  pointer-events: none;
  z-index: 3;
}

/* ručne písané popisky — bublina ako „ahoj" + šípka */
.ann {
  position: absolute;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  font-family: var(--hand);
  font-weight: 700;
  font-size: 1.5rem;
  line-height: 1;
  white-space: nowrap;
  pointer-events: none;
}
.ann__bubble {
  background: #fff;
  color: var(--ink);
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  box-shadow: 0 10px 22px -12px rgba(0, 0, 0, 0.45);
}
.ann__arr { width: 2.4rem; height: 2.4rem; flex: none; color: var(--blue); }
/* vpravo hore stojaci = CEO → bublina dole-vľavo, šípka hore-doprava k nemu */
.ann--right {
  top: 8%;
  right: 10rem;
  transform: rotate(3deg);
}
.ann--right .ann__arr { transform: scaleY(-1) rotate(45deg); }
/* vľavo sediaci = ja → bublina vľavo, šípka doprava, žltá ako „ahoj" */
.ann--left {
  top: 42%;
  left: -2.5rem;
  transform: rotate(-3deg);
}
.ann--left .ann__bubble { background: var(--yellow); }

.flip__dots {
  position: absolute;
  left: 50%;
  bottom: clamp(1.25rem, 3vw, 2rem);
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 2;
}
.flip__dots i {
  width: 38px;
  height: 6px;
  border-radius: 999px;
  background: rgba(21, 22, 23, 0.18);
  transition: background 0.4s ease, width 0.4s ease;
}
.flip__dots i.on { background: var(--ink); width: 54px; }

/* ── CESTA ───────────────────────────────────────── */
.cv {
  max-width: var(--maxw);
  margin-inline: auto;
  padding-block: clamp(2rem, 5vw, 3.5rem) clamp(3.5rem, 8vw, 6rem);
}
.cv__grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: clamp(1.5rem, 4vw, 3rem);
  margin-top: clamp(1.75rem, 4vw, 2.75rem);
}
.row {
  display: grid;
  grid-template-columns: minmax(0, 11rem) 1fr;
  gap: 0.5rem 1.5rem;
  padding-block: 1.3rem;
  border-top: 1px solid var(--line);
}
.row:last-child { border-bottom: 1px solid var(--line); }
.row__date { font-weight: 600; color: var(--blue); padding-top: 0.25rem; }
.row__role { font-family: var(--display); font-weight: 700; font-size: clamp(1.3rem, 2.4vw, 1.7rem); letter-spacing: -0.02em; }
.row__org { margin-top: 0.2rem; font-weight: 500; }
.row__meta { margin-top: 0.25rem; color: var(--muted); font-size: 0.95rem; }

.cv__side { display: flex; flex-direction: column; gap: 1rem; }
.panel { background: var(--bg-2); border-radius: var(--radius-sm); padding: 1.4rem 1.5rem; }
.panel__h { font-family: var(--display); font-weight: 700; font-size: 1.05rem; text-transform: lowercase; margin-bottom: 0.9rem; color: var(--muted); }
.meter { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-block: 0.5rem; }
.meter em { font-style: normal; color: var(--muted); font-size: 0.88rem; }
.dots { display: inline-flex; gap: 5px; }
.dots i { width: 9px; height: 9px; border-radius: 999px; background: var(--line); }
.dots i.on { background: var(--blue); }
.panel__edu { line-height: 1.5; color: var(--ink-2); }

/* ── FOOTER ──────────────────────────────────────── */
.foot {
  max-width: var(--maxw);
  margin-inline: auto;
  background: var(--ink);
  color: #fff;
  border-radius: var(--radius) var(--radius) 0 0;
  padding: clamp(2.5rem, 7vw, 5rem) clamp(1.75rem, 5vw, 4rem) clamp(2rem, 5vw, 3rem);
  margin-top: clamp(2rem, 5vw, 3rem);
}
/* preváž gutter z `.page > footer`, nech karta má svoj plný vnútorný okraj */
.page > footer.foot { padding-inline: clamp(1.75rem, 5vw, 4rem); }
.foot__hand { font-family: var(--hand); font-size: clamp(1.8rem, 4vw, 3rem); color: var(--yellow); line-height: 0.8; }
.foot__big {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(2.6rem, 10vw, 7rem);
  line-height: 0.9;
  letter-spacing: -0.03em;
  text-transform: lowercase;
}
.foot__mail {
  display: inline-block;
  margin-top: clamp(1.5rem, 3vw, 2.25rem);
  font-family: var(--display);
  font-weight: 600;
  font-size: clamp(1.3rem, 4vw, 2.4rem);
  letter-spacing: -0.02em;
  border-bottom: 2px solid transparent;
  transition: border-color 0.2s;
}
.foot__mail:hover { border-color: var(--yellow); }
.foot__links {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
  margin-top: clamp(2rem, 4vw, 3rem);
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  font-weight: 500;
}
.foot__links a { color: rgba(255, 255, 255, 0.78); transition: color 0.2s; }
.foot__links a:hover { color: var(--yellow); }
.foot__sig { margin-top: 1.25rem; color: rgba(255, 255, 255, 0.4); font-size: 0.85rem; }

/* ── DETAIL PROJEKTU (sheet) ─────────────────────── */
.sheet {
  position: fixed;
  inset: 0;
  z-index: 50;
  overflow-y: auto;
  background: rgba(13, 13, 13, 0.55);
  backdrop-filter: blur(6px);
  padding: clamp(0.75rem, 3vw, 2.5rem);
  animation: sheetin 0.25s ease;
}
@keyframes sheetin { from { opacity: 0; } to { opacity: 1; } }
.sheet__inner {
  position: relative;
  max-width: 1000px;
  margin-inline: auto;
  background: var(--bg);
  border-radius: var(--radius);
  padding: clamp(1.75rem, 5vw, 4rem);
}
.sheet__close {
  position: sticky;
  top: 0;
  float: right;
  display: grid;
  place-items: center;
  width: 2.8rem;
  height: 2.8rem;
  font-size: 1.1rem;
  border-radius: 999px;
  background: var(--bg-2);
  color: var(--ink);
  transition: background 0.2s;
}
.sheet__close:hover { background: var(--ink); color: #fff; }
.sheet__head { clear: both; }
.sheet__meta { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; align-items: center; font-weight: 600; }
.sheet__year { color: var(--blue); }
.sheet__kind { color: var(--muted); }
.sheet__title {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(2.6rem, 7vw, 5rem);
  line-height: 0.9;
  letter-spacing: -0.03em;
  text-transform: lowercase;
  margin-top: 0.75rem;
}
.sheet__summary {
  margin-top: 1.1rem;
  max-width: 46ch;
  font-size: clamp(1.1rem, 1.7vw, 1.35rem);
  line-height: 1.5;
  color: var(--ink-2);
}
.sheet__tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.25rem; }
.sheet__tags li {
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  background: var(--bg-2);
  color: var(--muted);
}

.feats { margin-top: clamp(2rem, 5vw, 3.5rem); display: grid; gap: clamp(1.5rem, 4vw, 3rem); }
.feat {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: clamp(1.25rem, 4vw, 3rem);
  align-items: center;
}
.feat--rev .feat__media { order: 2; }
.feat__media {
  display: block;
  width: 100%;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: color-mix(in srgb, var(--tint, var(--bg-2)) 16%, var(--bg-2));
  transition: transform 0.25s ease;
}
.feat__media img,
.feat__media video { width: 100%; height: 100%; object-fit: cover; display: block; }
/* telefónne screenshoty: ukáž celý telefón, nie orez */
.feat__media--phone {
  aspect-ratio: 4 / 3;
  display: grid;
  place-items: center;
  padding: clamp(1rem, 3vw, 2rem);
  background:
    radial-gradient(120% 90% at 50% 10%, color-mix(in srgb, var(--tint, #000) 26%, transparent), transparent 70%),
    color-mix(in srgb, var(--tint, var(--bg-2)) 14%, var(--bg-2));
}
.feat__media--phone img {
  height: 100%;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  border-radius: 18px;
  box-shadow: 0 24px 50px -24px rgba(0, 0, 0, 0.5);
}
.feat__media:hover { transform: translateY(-3px); }
.feat__title {
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(1.5rem, 3vw, 2.3rem);
  letter-spacing: -0.02em;
}
.feat__body { margin-top: 0.85rem; line-height: 1.6; color: var(--ink-2); font-size: clamp(1rem, 1.4vw, 1.12rem); }

/* ── LIGHTBOX ────────────────────────────────────── */
.lbx {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.5rem;
  padding: clamp(1rem, 4vw, 3rem);
  background: rgba(13, 13, 13, 0.92);
  backdrop-filter: blur(6px);
}
.lbx__fig { display: flex; flex-direction: column; align-items: center; gap: 0.9rem; min-width: 0; }
.lbx__fig img {
  max-width: min(92vw, 820px);
  max-height: 80vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 30px 80px -30px rgba(0, 0, 0, 0.8);
}
.lbx__fig figcaption { font-family: var(--sans); font-size: 0.9rem; color: rgba(255, 255, 255, 0.82); }
.lbx__close {
  position: absolute; top: clamp(1rem, 3vw, 2rem); right: clamp(1rem, 3vw, 2rem);
  font-size: 1.1rem; color: #fff; width: 2.6rem; height: 2.6rem;
  border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.3); transition: background 0.2s;
}
.lbx__close:hover { background: rgba(255, 255, 255, 0.12); }
.lbx__nav {
  font-size: 1.4rem; color: #fff; width: 3rem; height: 3rem;
  border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.3); transition: background 0.2s;
}
.lbx__nav:hover { background: rgba(255, 255, 255, 0.12); }

/* ── RESPONSIVE ──────────────────────────────────── */
@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; }
  .hero__right { order: -1; justify-items: start; }
  .polaroid { width: min(62%, 260px); }
  .kto__body { grid-template-columns: 1fr; }
  .bento { grid-template-columns: repeat(2, 1fr); }
  .tile { grid-column: span 1 !important; grid-row: span 1 !important; min-height: 190px; }
  .tile--lg { grid-column: span 2 !important; grid-row: span 2 !important; }
  .cv__grid { grid-template-columns: 1fr; }
  .poca { grid-template-columns: 1fr; gap: 1.5rem; align-content: center; }
  .poca__photo { width: min(78%, 320px); }
  .poca__mascot { width: clamp(80px, 28%, 150px); }
  .ann { font-size: 1.3rem; }
  .ann--right { right: 3rem; top: -1rem; }
  .ann--left { left: -0.5rem; top: 40%; }
  .feat { grid-template-columns: 1fr; gap: 1rem; }
  .feat--rev .feat__media { order: 0; }
  .feat__media--phone { aspect-ratio: 16 / 10; }
}
@media (max-width: 620px) {
  .nav__links { display: none; }
  .bento { grid-template-columns: 1fr; }
  .tile { grid-column: span 1 !important; grid-row: span 1 !important; min-height: 180px; }
  .tile--lg { grid-row: span 2 !important; }
  .row { grid-template-columns: 1fr; gap: 0.25rem; }
  .row__date { padding-top: 0; }
  .lbx { grid-template-columns: 1fr; }
  .lbx__nav { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .hero__left > *, .hero__right { opacity: 1; transform: none; }
  .tile:hover .tile__bg { transform: none; }
}
</style>
