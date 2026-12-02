<script setup>
// Koreň aplikácie. Jedna dlhá rolovacia stránka + detail Murmur.
import { swooshPhase } from './transition'
import murmurWordmark from './assets/murmur-wordmark.svg'
</script>

<template>
  <router-view />

  <!-- červený swoosh prechod medzi stránkami -->
  <div class="swoosh" :class="`swoosh--${swooshPhase}`" aria-hidden="true">
    <img class="swoosh__logo" :src="murmurWordmark" alt="Murmur" />
  </div>
</template>

<style>
.swoosh {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  background: #d8342a;
  transform: translateX(-100%);
  pointer-events: none;
}
.swoosh--idle {
  visibility: hidden;
  transform: translateX(-100%);
}
.swoosh--cover {
  animation: sw-cover 0.5s cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
.swoosh--hold {
  transform: translateX(0);
}
.swoosh--reveal {
  animation: sw-reveal 0.56s cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
@keyframes sw-cover {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}
@keyframes sw-reveal {
  from { transform: translateX(0); }
  to { transform: translateX(100%); }
}

.swoosh__logo {
  width: clamp(180px, 42vw, 420px);
  height: auto;
  opacity: 0;
  transform: scale(0.9);
}
.swoosh--cover .swoosh__logo,
.swoosh--hold .swoosh__logo {
  opacity: 1;
  transform: scale(1);
  transition: opacity 0.35s ease 0.12s, transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1) 0.12s;
}

@media (prefers-reduced-motion: reduce) {
  .swoosh--cover,
  .swoosh--reveal { animation-duration: 0.001ms; }
}
</style>
