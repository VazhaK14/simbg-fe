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
  <section id="alur" aria-labelledby="judul-alur" class="scroll-mt-20 border-b border-border bg-card/45">
    <div class="mx-auto max-w-300 px-4 py-12 sm:px-6 sm:py-16">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p class="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
            Alur Terintegrasi
          </p>
          <h2 id="judul-alur" class="mt-2! text-2xl! font-bold! tracking-[-0.03em]! sm:text-3xl!">
            Satu rantai kerja dari dapur hingga sekolah
          </h2>
        </div>
        <p class="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
          Setiap modul terhubung dalam satu siklus berurutan agar data gizi, stok, dan biaya tetap
          selaras.
        </p>
      </div>

      <ol
        class="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-2xs sm:grid-cols-2 lg:grid-cols-5"
      >
        <li
          v-for="(step, index) in steps"
          :key="step.code"
          class="flex flex-col justify-between bg-card p-5 transition-colors duration-200 hover:bg-accent/35 sm:p-6"
          :class="{ 'sm:col-span-2 lg:col-span-1': index === steps.length - 1 }"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex size-7 items-center justify-center rounded-md bg-accent font-mono text-xs font-bold text-primary"
              >
                {{ step.code }}
              </span>
              <span class="h-px flex-1 bg-border/80" aria-hidden="true" />
            </div>
            <h3 class="mt-4! text-base! font-semibold! tracking-tight text-foreground">
              {{ step.title }}
            </h3>
            <p class="mt-2! text-sm leading-relaxed text-muted-foreground">
              {{ step.summary }}
            </p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
