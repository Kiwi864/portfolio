<script setup>
// Murmur — prevzaté z Dušanovej stránky (seojiaf.oryks.org/#murmur):
// jeho obsah 1:1, jeho logo (Dot v murmure) a jeho skutočný maskot Dot (js/dot.js),
// ktorý vyskočí z loga a behá za kurzorom. Otvára sa červeným swooshom z domovskej dlaždice.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { swooshNavigate } from '../transition'
import { mount as mountDot } from '../dot.js'
import wordmarkSvg from '../assets/murmur-wordmark.svg?raw'

import recording from '../assets/murmur/recording.png'
import ideas from '../assets/murmur/ideas.png'
import graphShot from '../assets/murmur/graph.png'
import searchShot from '../assets/murmur/search.png'

const router = useRouter()
function goHome() {
  swooshNavigate(router, '/')
}

const cases = [
  { label: 'Povedz nápad, appka ho zapíše', img: recording, alt: 'Murmur počas nahrávania: Dot, červená tvár s bielymi očami, počúva nad bodkovým časovačom', body: 'Stačí stlačiť tlačidlo a nápad vysloviť nahlas. Murmur reč prepíše na text priamo v telefóne, aj bez internetu. Nahrávka telefón nikdy neopustí, takže tvoje nápady zostanú len tvoje. Appka rozumie po slovensky aj po anglicky.' },
  { label: 'Hotová poznámka bez písania', img: ideas, alt: 'Murmur: dnešný a včerajší nápad, každý s projektom, nadpisom, zhrnutím a tagmi', body: 'Z rozprávania vznikne poriadna poznámka. Murr jej dá výstižný názov, napíše krátke zhrnutie a vytiahne z nej úlohy. Ty len rozprávaš a o zvyšok sa postará appka.' },
  { label: 'Nápady sa triedia samé', img: graphShot, alt: 'Murmur graf: projekt ako veľký uzol s nápadmi okolo', body: 'Murmur pozná tvoje projekty a každý nový nápad sám zaradí tam, kam patrí. Prepojí ho aj s podobnými nápadmi, ktoré si už mal. Všetko k jednému projektu tak máš pokope a nič nezapadne v poznámkach, chatoch ani hlasovkách.' },
  { label: 'Murr sa pýta ďalej', img: searchShot, alt: 'Murmur vyhľadávanie: Murr sa pýta, čo hľadáš, s návrhmi otázok', body: 'Murr nápad len neodloží. Pýta sa na to, čo si ešte nedomyslel, a vedie zoznam otvorených otázok ku každému projektu. Vďaka tomu nápad nezostane ležať a máš chuť na ňom pokračovať.' },
]

// ── Dušanov Dot: namountuj a nechaj ho vyskočiť z loga ──
const view = ref(null)
let dot = null
onMounted(() => {
  try {
    dot = mountDot(view.value)
    // „landed" = animácia príchodu loga; tu stačí krátke oneskorenie na ustálenie layoutu
    dot.enter(new Promise((r) => setTimeout(r, 140)))
  } catch (err) {
    console.warn('dot failed to load', err)
  }
})
onBeforeUnmount(() => {
  // zastav slučku (dot.js beží kým má view triedu „open") a uprac canvas
  view.value?.classList.remove('open')
  view.value?.querySelectorAll('.mascot, .mascot-body').forEach((n) => n.remove())
})
</script>

<template>
  <!-- trieda „open" je nutná — dot.js podľa nej vie, že stránka je otvorená -->
  <div class="mc detail case open" ref="view">
    <!-- TOP BAR -->
    <a class="mc-back" href="#" @click.prevent="goHome" aria-label="Back to projects">
      <span aria-hidden="true">←</span> späť na portfólio
    </a>

    <!-- INTRO: logo (Dot v murmure) + text -->
    <div class="case-intro">
      <div class="detail-tile">
        <span class="cover" data-tone="ink">
          <svg class="glyph glyph-murmur" viewBox="18 18 72 72" aria-hidden="true">
            <g class="murmur-ring"><circle cx="79" cy="54" r="1.6" fill-opacity=".89"/><circle cx="78.37" cy="59.56" r="1.54" fill-opacity=".82"/><circle cx="76.52" cy="64.85" r="1.47" fill-opacity=".74"/><circle cx="73.55" cy="69.59" r="1.4" fill-opacity=".65"/><circle cx="69.59" cy="73.55" r="1.32" fill-opacity=".57"/><circle cx="64.85" cy="76.52" r="1.25" fill-opacity=".48"/><circle cx="59.56" cy="78.37" r="1.18" fill-opacity=".4"/><circle cx="54" cy="79" r="1.12" fill-opacity=".33"/><circle cx="48.44" cy="78.37" r="1.07" fill-opacity=".28"/><circle cx="43.15" cy="76.52" r="1.04" fill-opacity=".24"/><circle cx="38.41" cy="73.55" r="1.02" fill-opacity=".22"/><circle cx="34.45" cy="69.59" r="1.02" fill-opacity=".22"/><circle cx="31.48" cy="64.85" r="1.04" fill-opacity=".24"/><circle cx="29.63" cy="59.56" r="1.07" fill-opacity=".28"/><circle cx="29" cy="54" r="1.12" fill-opacity=".33"/><circle cx="29.63" cy="48.44" r="1.18" fill-opacity=".4"/><circle cx="31.48" cy="43.15" r="1.25" fill-opacity=".48"/><circle cx="34.45" cy="38.41" r="1.32" fill-opacity=".57"/><circle cx="38.41" cy="34.45" r="1.4" fill-opacity=".65"/><circle cx="43.15" cy="31.48" r="1.47" fill-opacity=".74"/><circle cx="48.44" cy="29.63" r="1.54" fill-opacity=".82"/><circle cx="54" cy="29" r="1.6" fill-opacity=".89"/><circle cx="59.56" cy="29.63" r="1.65" fill-opacity=".94"/><circle cx="64.85" cy="31.48" r="1.68" fill-opacity=".98"/><circle cx="69.59" cy="34.45" r="1.7"/><circle cx="73.55" cy="38.41" r="1.7"/><circle cx="76.52" cy="43.15" r="1.68" fill-opacity=".98"/><circle cx="78.37" cy="48.44" r="1.65" fill-opacity=".94"/></g>
            <g class="murmur-ring"><circle cx="84.87" cy="56.79" r="1.25" fill-opacity=".57"/><circle cx="83.84" cy="62.41" r="1.21" fill-opacity=".53"/><circle cx="81.78" cy="67.75" r="1.17" fill-opacity=".48"/><circle cx="78.78" cy="72.62" r="1.12" fill-opacity=".42"/><circle cx="74.94" cy="76.86" r="1.07" fill-opacity=".37"/><circle cx="70.38" cy="80.32" r="1.02" fill-opacity=".31"/><circle cx="65.27" cy="82.88" r="0.97" fill-opacity=".26"/><circle cx="59.77" cy="84.46" r="0.93" fill-opacity=".21"/><circle cx="54.07" cy="85" r="0.89" fill-opacity=".17"/><circle cx="48.38" cy="84.49" r="0.86" fill-opacity=".13"/><circle cx="42.87" cy="82.93" r="0.83" fill-opacity=".11"/><circle cx="37.74" cy="80.4" r="0.82" fill-opacity=".09"/><circle cx="33.17" cy="76.96" r="0.81" fill-opacity=".08"/><circle cx="29.31" cy="72.74" r="0.81" fill-opacity=".08"/><circle cx="26.28" cy="67.88" r="0.82" fill-opacity=".1"/><circle cx="24.2" cy="62.56" r="0.84" fill-opacity=".12"/><circle cx="23.14" cy="56.93" r="0.87" fill-opacity=".15"/><circle cx="23.13" cy="51.21" r="0.91" fill-opacity=".19"/><circle cx="24.16" cy="45.59" r="0.95" fill-opacity=".23"/><circle cx="26.22" cy="40.25" r="0.99" fill-opacity=".28"/><circle cx="29.22" cy="35.38" r="1.04" fill-opacity=".34"/><circle cx="33.06" cy="31.14" r="1.09" fill-opacity=".39"/><circle cx="37.62" cy="27.68" r="1.14" fill-opacity=".45"/><circle cx="42.73" cy="25.12" r="1.19" fill-opacity=".5"/><circle cx="48.23" cy="23.54" r="1.23" fill-opacity=".55"/><circle cx="53.93" cy="23" r="1.27" fill-opacity=".59"/><circle cx="59.62" cy="23.51" r="1.3" fill-opacity=".63"/><circle cx="65.13" cy="25.07" r="1.33" fill-opacity=".65"/><circle cx="70.26" cy="27.6" r="1.34" fill-opacity=".67"/><circle cx="74.83" cy="31.04" r="1.35" fill-opacity=".68"/><circle cx="78.69" cy="35.26" r="1.35" fill-opacity=".68"/><circle cx="81.72" cy="40.12" r="1.34" fill-opacity=".66"/><circle cx="83.8" cy="45.44" r="1.32" fill-opacity=".64"/><circle cx="84.86" cy="51.07" r="1.29" fill-opacity=".61"/></g>
            <g class="murmur-face"><circle cx="54" cy="54" r="18"/><g class="murmur-eyes"><rect x="44.51" y="47.05" width="9.04" height="8.42" rx="3.58"/><rect x="57.69" y="47.05" width="9.04" height="8.42" rx="3.58"/></g></g>
          </svg>
        </span>
      </div>

      <div class="detail-text">
        <h1 id="murmur-title" class="mc-title" aria-label="Murmur"><span class="wm" v-html="wordmarkSvg"></span></h1>
        <p class="detail-sub">Appka na poznámky, ktorá je vlastne len hlasový diktafón: ty rozprávaš, AI zvyšok usporiada.</p>
        <p class="detail-key">Stlač Dot, červenú tvár v strede spodnej lišty, a povedz, čo máš v hlave. Z každej nahrávky vznikne pomenovaná poznámka s krátkym zhrnutím, úlohami a tagmi, zaradená do projektu a prepojená s podobnými nápadmi — takže Nápady, Projekty, Úlohy aj Graf sa vyplnia samy.</p>
        <p class="detail-meta">Hlasové poznámky, ktoré usporiada AI<br />Mobilná appka · hlasové nahrávanie</p>
      </div>
    </div>

    <!-- HOW IT WORKS — štyri screeny s popismi (jeho obsah) -->
    <ol class="case-track">
      <li v-for="c in cases" :key="c.label" class="case-item">
        <figure class="case-shot">
          <div class="phone"><img :src="c.img" :alt="c.alt" loading="lazy" /></div>
          <figcaption><strong>{{ c.label }}</strong>{{ c.body }}</figcaption>
        </figure>
      </li>
    </ol>

    <footer class="mc-foot">
      <button class="mc-foot__btn" type="button" @click="goHome">← späť na portfólio</button>
    </footer>
  </div>
</template>

<style>
/* všetko pod .mc — canvas maskota sa pridáva dynamicky, preto neskopované */
.mc {
  position: relative;
  min-height: 100dvh;
  background: #faf7f4;
  color: var(--ink);
  overflow-x: clip;
  padding: 0 clamp(1.1rem, 4vw, 3.5rem) 4rem;
}

/* späť */
.mc .mc-back {
  position: sticky;
  top: 1rem;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 1rem;
  font-weight: 600;
  font-size: 0.98rem;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  transition: background 0.2s;
}
.mc .mc-back:hover { background: #ff4632; }

/* intro: logo + text */
.mc .case-intro {
  max-width: var(--maxw);
  margin: clamp(1.5rem, 5vw, 3.5rem) auto 0;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: clamp(1.5rem, 5vw, 4rem);
}
.mc .detail-tile {
  position: relative;
  flex: none;
  width: min(280px, 46vw);
  aspect-ratio: 1;
}
.mc .cover {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 22.5%;
  background: radial-gradient(130% 100% at 25% 15%, #222225 0%, #111113 62%, #0a0a0b 100%);
}
.mc .glyph-murmur { width: 62%; height: 62%; }
.mc .glyph-murmur .murmur-ring { fill: #f4f4f5; transform-box: fill-box; transform-origin: center; animation: murmur-ring 1.8s ease-in-out infinite; }
.mc .glyph-murmur .murmur-ring + .murmur-ring { animation-delay: 0.12s; }
.mc .glyph-murmur .murmur-face > circle { fill: #ff4632; }
.mc .glyph-murmur .murmur-eyes { fill: #fff; transform-box: fill-box; transform-origin: center; animation: murmur-blink 3.6s ease-in-out infinite; }
@keyframes murmur-ring { 0%, 45%, 100% { scale: 1; } 18% { scale: 1.06; } }
@keyframes murmur-blink { 0%, 4%, 11%, 100% { scale: 1; } 7% { scale: 1 0.1; } }

.mc .detail-text { flex: 1 1 380px; min-width: 0; }
.mc .detail-text h1.mc-title { margin: 0; line-height: 0; }
.mc .mc-title .wm { display: block; width: clamp(180px, 34vw, 360px); }
.mc .mc-title svg { display: block; width: 100%; height: auto; }
/* inline style="fill:white" v SVG prebijeme — čierny wordmark */
.mc .mc-title svg path { fill: #151617 !important; }
.mc .detail-sub {
  margin-top: 1rem;
  max-width: 34ch;
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(1.3rem, 2.6vw, 2rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
}
.mc .detail-key {
  margin-top: 1.1rem;
  max-width: 54ch;
  font-size: clamp(1.02rem, 1.4vw, 1.2rem);
  line-height: 1.6;
  color: var(--ink-2);
}
.mc .detail-meta { margin-top: 1.1rem; color: var(--muted); font-weight: 600; line-height: 1.5; font-size: 0.95rem; }

/* how it works */
.mc .case-track {
  max-width: var(--maxw);
  margin: clamp(2.5rem, 6vw, 4.5rem) auto 0;
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: clamp(1.5rem, 4vw, 3rem);
}
.mc .case-item { margin: 0; }
.mc .case-shot { margin: 0; display: flex; flex-direction: column; gap: 1.25rem; }
.mc .phone {
  align-self: center;
  width: min(260px, 70vw);
  background: #151617;
  padding: 10px;
  border-radius: 34px;
  box-shadow: 0 30px 60px -28px rgba(0, 0, 0, 0.5);
}
/* orež na pomer bežného iPhonu (402×874), neroztahuj — dlhšie screeny sa zrežú odspodu */
.mc .phone img {
  width: 100%;
  aspect-ratio: 402 / 874;
  object-fit: cover;
  object-position: top;
  display: block;
  border-radius: 25px;
}
.mc .case-shot figcaption {
  font-size: clamp(1.02rem, 1.4vw, 1.18rem);
  line-height: 1.6;
  color: var(--ink-2);
}
.mc .case-shot figcaption strong {
  display: block;
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(1.4rem, 2.6vw, 2rem);
  letter-spacing: -0.02em;
  color: var(--ink);
  margin-bottom: 0.5rem;
}

/* päta */
.mc .mc-foot {
  max-width: var(--maxw);
  margin: clamp(2.5rem, 6vw, 4rem) auto 0;
  text-align: center;
}
.mc .mc-foot__btn {
  font-weight: 600;
  padding: 0.8rem 1.6rem;
  border-radius: 999px;
  border: 1.5px solid var(--ink);
  transition: background 0.2s, color 0.2s;
}
.mc .mc-foot__btn:hover { background: var(--ink); color: #fff; }

/* Dušanov maskot (canvas pridaný z dot.js) */
.mc .mascot { position: fixed; top: 0; left: 0; z-index: 10; pointer-events: none; }
.mc .mascot-body { position: fixed; top: 0; left: 0; z-index: 10; border-radius: 50%; cursor: pointer; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }

@media (max-width: 760px) {
  .mc .case-track { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .mc .glyph-murmur .murmur-ring,
  .mc .glyph-murmur .murmur-eyes { animation: none; }
}
</style>
