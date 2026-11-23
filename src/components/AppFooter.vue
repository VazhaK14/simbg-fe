<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Utensils } from '@lucide/vue'
import { menuUtama } from '@/shared/navigation'

const tahun = new Date().getFullYear()
</script>

<template>
  <footer class="app-footer">
    <div class="kontainer">
      <div class="app-footer__main">
        <div class="app-footer__identity">
          <RouterLink to="/" class="app-footer__brand" aria-label="SIMBG — Home"
            ><Utensils aria-hidden="true" /><span>SIMBG</span></RouterLink
          >
          <p>
            Sistem Informasi Program Makan Bergizi Gratis.<br />Mendukung sekolah dan penerima
            manfaat.
          </p>
        </div>
        <nav class="app-footer__nav" aria-label="Navigasi footer">
          <RouterLink v-for="item in menuUtama" :key="item.ke" :to="item.ke">{{
            item.label
          }}</RouterLink>
        </nav>
      </div>
      <div class="app-footer__bottom">
        <span>© {{ tahun }} SIMBG</span><span>Sekolah dan Penerima Manfaat</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  margin-top: auto;
  border-top: 1px solid var(--border);
  background: var(--accent);
  color: var(--foreground);
}
.app-footer__main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 32px 0 28px;
}
.app-footer__identity {
  max-width: 45ch;
}
.app-footer__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--primary);
}
.app-footer__brand svg {
  width: 20px;
  height: 20px;
}
.app-footer__brand span {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}
.app-footer__identity p {
  margin-top: 10px;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  line-height: 1.7;
}
.app-footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  justify-content: flex-end;
}
.app-footer__nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.8125rem;
  text-decoration: none;
}
.app-footer__nav a:hover {
  color: var(--primary);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.app-footer a:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 4px;
  border-radius: 4px;
}
.app-footer__bottom {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 24px;
  padding: 16px 0 20px;
  border-top: 1px solid var(--border);
  color: var(--muted-foreground);
  font-size: 0.75rem;
}
@media (max-width: 700px) {
  .app-footer__main {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding-top: 28px;
    padding-bottom: 20px;
  }
  .app-footer__nav {
    justify-content: flex-start;
    gap: 4px 20px;
  }
}
</style>
