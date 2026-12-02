// Červený „swoosh" prechod medzi stránkami (ako u Dušana Hlavatého).
// Zdieľaný stav: App.vue vykresľuje prekrytie, komponenty spúšťajú navigáciu.
import { ref } from 'vue'

// 'idle' | 'cover' | 'hold' | 'reveal'
export const swooshPhase = ref('idle')
let busy = false

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Prekryje obrazovku červenou, prepne route pod ňou, potom ju odkryje.
export async function swooshNavigate(router, to) {
  if (busy) return
  busy = true
  swooshPhase.value = 'cover' // červená nabehne a zakryje
  await wait(500)
  swooshPhase.value = 'hold' // chvíľu drží, ukáže logo
  await wait(260)
  await router.push(to) // výmena stránky pod prekrytím
  window.scrollTo(0, 0)
  swooshPhase.value = 'reveal' // červená odíde a odkryje novú stránku
  await wait(560)
  swooshPhase.value = 'idle'
  busy = false
}
