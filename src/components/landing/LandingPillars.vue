<script setup lang="ts">
const vegImage = `${import.meta.env.BASE_URL}assets/sayuran-segar.webp`
const mealImage = `${import.meta.env.BASE_URL}assets/bekal-bergizi.webp`

const pillars = [
  {
    title: 'Akuntabilitas Rantai Pasok',
    description:
      'Setiap pesanan pembelian, penerimaan barang, masa simpan bahan, dan mutasi stok tercatat rapi per dapur SPPG.',
  },
  {
    title: 'Verifikasi Penerima Presisi',
    description:
      'Data sekolah mitra, rombongan belajar, kuota, dan antrian verifikasi penerima dikelola bertahap agar tepat sasaran.',
  },
  {
    title: 'Kendali Akses Sesuai Peran',
    description:
      'Alur kerja menyesuaikan peran Koordinator BGN, Kepala SPPG, Petugas SPPG, hingga Ahli Gizi dalam satu sistem.',
  },
]
</script>

<template>
  <section aria-labelledby="judul-pilar" class="border-t border-border bg-muted/60">
    <div
      class="mx-auto grid max-w-300 grid-cols-1 gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-x-8 lg:py-24"
    >
      <div
        class="grid min-w-0 grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-end gap-4 lg:col-span-6"
      >
        <figure class="m-0 min-w-0">
          <img
            :src="vegImage"
            alt="Keranjang berisi sayuran segar seperti jagung, wortel, labu, dan tomat."
            width="1600"
            height="1067"
            loading="lazy"
            class="block aspect-[3/4] w-full rounded-sm object-cover object-center"
          />
          <figcaption class="mt-3 text-sm text-muted-foreground">
            Bahan baku segar &amp; terstandar
          </figcaption>
        </figure>
        <figure class="m-0 min-w-0 pb-16">
          <img
            :src="mealImage"
            alt="Kotak bekal berisi nasi, ayam suwir, brokoli, dan wortel."
            width="1600"
            height="1200"
            loading="lazy"
            class="block aspect-square w-full rounded-sm object-cover object-center"
          />
          <figcaption class="mt-3 text-sm text-muted-foreground">
            Porsi seimbang siap distribusi
          </figcaption>
        </figure>
      </div>

      <div class="min-w-0 lg:col-span-5 lg:col-start-8">
        <h2
          id="judul-pilar"
          class="text-[clamp(2rem,3.6vw,2.75rem)]! leading-[1.08]! font-bold! tracking-[-0.03em]! wrap-break-word"
        >
          Dirancang untuk ketertiban di setiap tahapan
        </h2>
        <p class="mt-4! max-w-[46ch] text-base leading-relaxed text-muted-foreground">
          Antarmuka yang ringkas memastikan petugas lapangan dan tim pengelola dapat bekerja cepat
          tanpa hambatan administratif.
        </p>

        <ul class="mt-10">
          <li
            v-for="pillar in pillars"
            :key="pillar.title"
            class="border-t border-foreground/80 py-6"
          >
            <h3 class="text-lg! font-semibold! text-foreground">{{ pillar.title }}</h3>
            <p class="mt-2! text-base leading-relaxed text-muted-foreground">
              {{ pillar.description }}
            </p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
