<script setup lang="ts">
const steps = [
  {
    code: '01',
    title: 'Perencanaan Menu',
    summary: 'Susun resep, siklus menu, dan standar kecukupan gizi sesuai kebutuhan porsi.',
  },
  {
    code: '02',
    title: 'Pendataan Penerima',
    summary: 'Verifikasi sekolah mitra, rombongan belajar, dan daftar penerima manfaat.',
  },
  {
    code: '03',
    title: 'Pengadaan & Stok',
    summary: 'Kelola pemasok, pesanan pembelian, penerimaan barang, hingga masa simpan.',
  },
  {
    code: '04',
    title: 'Distribusi Porsi',
    summary: 'Jadwalkan pengiriman dapur dan pantau konfirmasi penerimaan di sekolah.',
  },
  {
    code: '05',
    title: 'Pertanggungjawaban',
    summary: 'Pantau realisasi anggaran, klaim, tagihan, serta denda insiden terstruktur.',
  },
]
</script>

<template>
  <section
    id="alur"
    aria-labelledby="judul-alur"
    class="scroll-mt-20 bg-primary text-primary-foreground"
  >
    <div class="mx-auto max-w-300 px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div class="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
        <h2
          id="judul-alur"
          class="max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)]! leading-[1.05]! font-bold! tracking-[-0.03em]! wrap-break-word text-primary-foreground lg:col-span-7"
        >
          Satu rantai kerja dari dapur hingga sekolah
        </h2>
        <p
          class="max-w-[40ch] self-end text-base leading-relaxed text-primary-foreground/80 lg:col-span-4 lg:col-start-9"
        >
          Setiap modul terhubung dalam satu siklus berurutan agar data gizi, stok, dan biaya tetap
          selaras.
        </p>
      </div>

      <ol
        class="mt-14 grid grid-cols-1 border-l border-primary-foreground/30 sm:grid-cols-2 lg:grid-cols-5 lg:border-t lg:border-l-0"
      >
        <li
          v-for="step in steps"
          :key="step.code"
          class="relative min-w-0 py-6 pl-6 lg:py-0 lg:pt-8 lg:pr-6 lg:pl-0"
        >
          <span
            aria-hidden="true"
            class="absolute top-8 -left-[5px] size-[9px] rounded-full bg-secondary lg:-top-[5px] lg:left-0"
          />
          <span
            class="block text-5xl leading-none font-bold tracking-[-0.04em] text-secondary tabular-nums"
          >
            {{ step.code }}
          </span>
          <h3 class="mt-5! text-lg! font-semibold! text-primary-foreground">
            {{ step.title }}
          </h3>
          <p class="mt-2! text-sm leading-relaxed text-primary-foreground/75">
            {{ step.summary }}
          </p>
        </li>
      </ol>
    </div>
  </section>
</template>
