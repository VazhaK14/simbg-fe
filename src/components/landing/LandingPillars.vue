<script setup lang="ts">
import { ClipboardCheck, Layers, ShieldCheck } from '@lucide/vue'

const vegImage = `${import.meta.env.BASE_URL}assets/sayuran-segar.webp`
const mealImage = `${import.meta.env.BASE_URL}assets/bekal-bergizi.webp`

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Akuntabilitas Rantai Pasok',
    description:
      'Setiap pesanan pembelian, penerimaan barang, masa simpan bahan, dan mutasi stok tercatat rapi per dapur SPPG.',
  },
  {
    icon: ClipboardCheck,
    title: 'Verifikasi Penerima Presisi',
    description:
      'Data sekolah mitra, rombongan belajar, kuota, dan antrian verifikasi penerima dikelola bertahap agar tepat sasaran.',
  },
  {
    icon: Layers,
    title: 'Kendali Akses Sesuai Peran',
    description:
      'Alur kerja menyesuaikan peran Koordinator BGN, Kepala SPPG, Petugas SPPG, hingga Ahli Gizi dalam satu sistem.',
  },
]
</script>

<template>
  <section aria-labelledby="judul-pilar" class="border-t border-border bg-card/45">
    <div
      class="mx-auto grid max-w-300 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-14 lg:py-20"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <figure class="m-0 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-sm">
          <div class="overflow-hidden rounded-xl">
            <img
              :src="vegImage"
              alt="Keranjang berisi sayuran segar seperti jagung, wortel, labu, dan tomat."
              width="1600"
              height="1067"
              loading="lazy"
              class="block aspect-[4/3] w-full object-cover object-center sm:aspect-[4/4.6]"
            />
          </div>
          <figcaption class="px-2 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">
            Bahan baku segar &amp; terstandar
          </figcaption>
        </figure>

        <figure
          class="m-0 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-sm sm:translate-y-5"
        >
          <div class="overflow-hidden rounded-xl">
            <img
              :src="mealImage"
              alt="Kotak bekal berisi nasi, ayam suwir, brokoli, dan wortel."
              width="1600"
              height="1200"
              loading="lazy"
              class="block aspect-[4/3] w-full object-cover object-center sm:aspect-[4/4.6]"
            />
          </div>
          <figcaption class="px-2 pt-2.5 pb-1 text-xs font-medium text-muted-foreground">
            Porsi seimbang siap distribusi
          </figcaption>
        </figure>
      </div>

      <div>
        <p class="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
          Standar Operasional
        </p>
        <h2 id="judul-pilar" class="mt-2! text-2xl! font-bold! tracking-[-0.03em]! sm:text-3xl!">
          Dirancang untuk ketertiban di setiap tahapan
        </h2>
        <p class="mt-3! max-w-[50ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
          Antarmuka yang ringkas memastikan petugas lapangan dan tim pengelola dapat bekerja cepat
          tanpa hambatan administratif.
        </p>

        <ul class="mt-7 divide-y divide-border border-y border-border">
          <li v-for="pillar in pillars" :key="pillar.title" class="flex gap-4 py-5">
            <span
              class="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-accent/80 text-primary"
            >
              <component :is="pillar.icon" class="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 class="text-base! font-semibold! text-foreground">{{ pillar.title }}</h3>
              <p class="mt-1! text-sm leading-relaxed text-muted-foreground">
                {{ pillar.description }}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
