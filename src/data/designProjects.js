// Jediný zdroj pravdy pre prácu na portfóliu.
// Dizajnérske projekty ťahajú obrázky z Figmy; obrázky žijú v
// src/assets/projects a sú importované, aby ich Vite odtlačkoval.

import kiwiTickets from '../assets/projects/kiwi-tickets.png'
import kiwiHome from '../assets/projects/kiwi-home.png'
import kiwiPlace from '../assets/projects/kiwi-place.png'
import kiwiLogin from '../assets/projects/kiwi-login.png'
import kiwiPlanner from '../assets/projects/kiwi-planner.png'
import kiwiThumb from '../assets/projects/kiwi-thumb.webp'
import kiwiBanner from '../assets/projects/kiwi-banner.webp'

import coffeeThumb from '../assets/projects/coffee-thumb.webp'
import coffeePost1 from '../assets/projects/coffee-post1.webp'
import coffeePost3 from '../assets/projects/coffee-post3.webp'
import coffeeStory from '../assets/projects/coffee-story.webp'
import coffeeLinkedin from '../assets/projects/coffee-linkedin.webp'

import motionSpace from '../assets/projects/motion-space.png'
import motionStage from '../assets/projects/motion-stage.png'

import murmurRecording from '../assets/projects/murmur-recording.webp'
import murmurIdeas from '../assets/projects/murmur-ideas.webp'
import murmurGraph from '../assets/projects/murmur-graph.webp'
import murmurSearch from '../assets/projects/murmur-search.webp'
import murmurCard from '../assets/projects/murmur-card.jpg'
import medyumCard from '../assets/projects/medyum-card.jpg'
import skyroHackathon from '../assets/projects/skyro-hackathon.jpg'
import skyroGamejam from '../assets/projects/skyro-gamejam.jpg'
import skyroDiplom from '../assets/projects/skyro-diplom.jpg'
import skyroBanner from '../assets/projects/skyro-banner.jpg'

// Súbory v public/ Vite neodtlačkuje, takže base URL ('/' v dev-e,
// '/portfolio/' v GitHub Pages builde) pridávame ručne.
const base = import.meta.env.BASE_URL

// ── DIZAJN / PRODUKT ───────────────────────────────────────────────────
export const designProjects = [
  {
    slug: 'skyro-staz',
    title: 'Skyro — dizajnérska stáž',
    kind: 'Dizajnérska stáž · social media vizuály',
    year: '2026',
    note: 'Dizajnérska stáž na Skyro — strednej škole pre AI a IT. Tvorím vizuály a príspevky pre Instagram školy: od konceptu cez layout až po finálnu grafiku.',
    tags: ['Dizajn', 'Instagram', 'Social media', 'Branding'],
    summary:
      'Dizajnérska stáž na Skyro — strednej škole pre AI a IT. Tvorím vizuály a príspevky pre Instagram školy: od konceptu cez layout až po finálnu grafiku.',
    cover: skyroBanner,
    tint: '#3b1f8a',
    dark: true,
    features: [
      {
        img: skyroHackathon,
        title: 'Hackathon — plagát',
        body: 'Instagramový príspevok na odpromovanie hackathonu na škole Skyro, s témou: „Ako premeniť návštevníka appky na pravidelného používateľa?"',
      },
      {
        img: skyroDiplom,
        title: 'Diplom — 1. miesto',
        body: 'Šablóna diplomu pre víťazov hackathonu, v rovnakom vizuálnom jazyku ako plagát.',
      },
      {
        img: skyroGamejam,
        title: 'Príspevky s prácami študentov',
        body: 'Séria príspevkov, v ktorej dizajnujem vizuály prezentujúce projekty našich študentov — od layoutu cez typografiu až po finálnu grafiku.',
      },
    ],
  },
  {
    slug: 'murmur',
    title: 'Murmur',
    kind: 'Mobilná appka · hlasové poznámky s AI',
    year: '2026',
    note: 'Appka na poznámky, ktorá je vlastne len hlasový diktafón — povieš, čo máš v hlave, a AI zvyšok usporiada. Spoluzaložený produkt v oryks.',
    tags: ['Produkt', 'Mobilná appka', 'AI', 'Spoluzakladateľ'],
    // pozadie dlaždice: červená karta s Dotom a Notes screenom
    cover: murmurCard,
    coverPos: '70% 50%', // drž vpravo — Dot a telefón
    tint: '#d8342a',
    dark: true,
    phone: true,
    summary:
      'Murmur je appka na poznámky, ktorá je vlastne len hlasový diktafón: ťukneš na Dot, povieš, čo máš v hlave, a AI zvyšok usporiada. Reč sa prepisuje priamo v telefóne cez whisper.cpp, po slovensky aj anglicky.',
    features: [
      {
        img: murmurRecording,
        title: 'Povedz to',
        body: 'Ťukni na Dot alebo ho podrž a hovor — po slovensky, anglicky alebo namiešane. Dot počúva a prikyvuje tvojmu hlasu, nahráva aj so zhasnutou obrazovkou. Reč sa prepíše na text priamo v telefóne, cez whisper.cpp.',
      },
      {
        img: murmurIdeas,
        title: 'Poznámka, nie nahrávka',
        body: 'Jazykový model dá každej nahrávke názov, krátke zhrnutie a tagy a vytiahne úlohy: len to, čo si povedal, že treba spraviť — nie každý nápad, čo spomenieš.',
      },
      {
        img: murmurGraph,
        title: 'Zaradené za teba',
        body: 'Každý nápad padne do projektu — existujúceho alebo nového, ktorý model pomenuje — a prepojí sa s podobnými nápadmi jednou vetou prečo. V grafe sú projekty veľké uzly s nápadmi okolo.',
      },
      {
        img: murmurSearch,
        title: 'Otvorené otázky',
        body: 'Murmur si všimne otázky, ktoré si v poznámkach nechal otvorené — veci, nad ktorými si rozmýšľal, ale nedoriešil — a drží ti ich na očiach, aby sa nestratili.',
      },
    ],
  },
  {
    slug: 'kiwitravels',
    title: 'KiwiTravels',
    kind: 'Cestovateľská appka · UI/UX a branding',
    year: '2025',
    note: 'Appka na hľadanie letov a plánovanie výletov so sviežou zelenou identitou — od splash-u cez stránky miest až po plánovač lístkov.',
    tags: ['Produktový dizajn', 'Branding', 'UI kit'],
    cover: kiwiThumb,
    heroCover: kiwiBanner,
    tint: '#2f7d4f',
    summary:
      'KiwiTravels mení „kam by sme mali ísť?" na kúpený let v pár ťukoch. Navrhol som celú cestu — značku, onboarding, objavovanie aj kúpu lístka — okolo jasnej, optimistickej zelenej identity.',
    phone: true,
    features: [
      {
        img: kiwiHome,
        title: 'Od hľadania po palubný lístok',
        body: 'Domov ukazuje odporúčané a populárne destinácie, stránky miest odpovedajú na reálne otázky — vzdialenosť, čas cesty, hodnotenia — a plánovač poskladá lístok, ktorý pošleš ďalej. Každá obrazovka zdieľa jednu spodnú navigáciu a jeden vizuálny rytmus.',
      },
      {
        img: kiwiPlace,
        title: 'Svieža zelená identita',
        body: 'Značka spája rozkrojené kiwi s pinom na mape — cestovanie a rast v jednom glyfe. Paleta stojí na sebavedomej zelenej, ktorá znamená „choď": dovolenie kúpiť ten výlet.',
      },
      {
        img: kiwiPlanner,
        title: 'Plánovač výletu',
        body: 'Priateľský, ale tesný typ drží rozhranie pokojné aj pri množstve obsahu — od výsledkov letov cez prihlásenie až po hotový lístok.',
      },
    ],
  },
  {
    slug: 'coffee-good',
    title: 'Coffee Good',
    kind: 'Reklama a sociálne siete',
    year: '2024',
    note: 'Kampaň pre kávovú značku — Instagram príspevky, story a LinkedIn cover postavené na jednom teplom, fotorealistickom kľúčovom vizuáli.',
    tags: ['Kampaň', 'Social', 'Art direction'],
    cover: coffeeThumb,
    heroCover: coffeeLinkedin,
    tint: '#6f4a2f',
    summary:
      'Sociálna kampaň pre kávovú značku okolo linky „Good Coffee. Good Mood." Jeden fotorealistický kľúčový vizuál — šálka, zrnká a čerstvé listy na teplom dreve — prispôsobený do každého formátu.',
    features: [
      {
        img: coffeePost1,
        title: 'Jeden kľúčový vizuál, každý formát',
        body: 'Hero kompozícia — latte, rozsypané zrnká, presvietené listy a stúpajúca para — bola postavená raz a potom nasadená do štvorcového feedu, vertikálnej story aj širokého LinkedIn banneru. Fokusová šálka prežije každý orez.',
      },
      {
        img: coffeeStory,
        title: 'Teplo, ktoré cítiš',
        body: 'Paleta pražených hnedých a smotanovej, ručný skript a plytká hĺbka ostrosti predajú náladu skôr, než si prečítaš slovo. Tagline sedí na dreve, akoby tam bol vypálený.',
      },
    ],
  },
  {
    slug: 'motion-graphics',
    title: 'Motion Graphics',
    kind: 'Motion a dizajn scén',
    year: '2024',
    note: 'Filmové pozadia pre krátke videá — orbitálny východ slnka a teplá produktová scéna, postavené na nekonečné opakovanie.',
    tags: ['Motion', 'Kompozícia', 'Dizajn scén'],
    cover: motionSpace,
    coverVideo: `${base}videos/motion-space.mp4`,
    tint: '#10131f',
    motion: true,
    summary:
      'Dve filmové scény ako plátno pre krátke video: orbitálny východ slnka nad Zemou a teplá, oblúkom nasvietená produktová scéna. Postavené na loop a na to, aby pod nimi čitateľne sedel text alebo produkt.',
    features: [
      {
        img: motionSpace,
        video: `${base}videos/motion-space.mp4`,
        title: 'Scény, nie statické zábery',
        body: 'Každý záber je naaranžovaný na pohyb. Východ slnka je načasovaný tak, aby svetlo preťalo horizont; produktová scéna čaká nasvietená a prázdna, kým do záberu niečo spadne.',
      },
      {
        img: motionStage,
        video: `${base}videos/motion-stage.mp4`,
        title: 'Svetlo robí robotu',
        body: 'Jeden teplý kľúč na drevenej scéne, tvrdý rim na planéte — hĺbka a nálada prichádzajú zo svetla, nie z neporiadku. Obe scény sú zgradované tak, aby na nich čitateľne sedel biely text a produkt.',
      },
    ],
  },
]

// ── KÓD / FRONTEND ─────────────────────────────────────────────────────
export const frontendProjects = [
  {
    slug: 'medium',
    title: 'Medium — rekreácia',
    year: '2026',
    url: 'https://medium.oryks.org',
    note: 'Kompletná rekreácia Medium.com — čítanie aj písanie článkov, feedy a stránkovanie — ručne postavená vo vanilla JavaScripte, HTML a CSS, bez frameworku. Pridáva vlastný AI generátor obrázkov, takže autori tvoria grafiku k článku priamo v editore. Pol roka práce; projekt získal ocenenie za najlepší projekt.',
    stack: ['JavaScript', 'HTML', 'CSS', 'AI image API'],
    metric: 'live · medium.oryks.org',
    cover: medyumCard,
    coverPos: '50% 22%', // drž hore — Medium wordmark
    coverLight: true, // krémová karta → čierny text
  },
  {
    slug: 'kocky',
    title: 'Kocky — kocková hra',
    year: '2026',
    url: 'https://kocky.oryks.org',
    note: 'Online verzia kockovej hry Farkle z Kingdom Come: Deliverance II. Verejné aj súkromné multiplayer lobby, nastaviteľné stávky a mechanika hoď / nechaj / ulož, zabalené do stredovekej krčmovej témy.',
    stack: ['TypeScript', 'Node.js', 'HTML', 'CSS'],
    metric: 'live · kocky.oryks.org',
  },
]
