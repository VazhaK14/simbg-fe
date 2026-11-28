<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { moduleCatalog, moduleEntry, type ModuleDefinition } from '@/modules/catalog'
import { sessionUser } from '@/shared/auth/session'

const facts = [
  { value: '05', label: 'Modul terintegrasi' },
  { value: 'Hulu–hilir', label: 'Siklus operasional' },
  { value: 'Berbasis peran', label: 'Kendali akses' },
]

function moduleFeatures(module: ModuleDefinition) {
  const items = module.navigation
    .flatMap((group) => group.items)
    .map((item) => item.label)
    .filter((label) => label !== 'Beranda')
  const visible = items.slice(0, 3)
  const remaining = Math.max(0, items.length - 3)
  return remaining > 0 ? `${visible.join(', ')}, dan ${remaining} lainnya` : visible.join(', ')
}
</script>

<template>
  <section id="modul" aria-labelledby="judul-modul" class="scroll-mt-20">
    <div class="mx-auto max-w-300 px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <div class="grid gap-8 lg:grid-cols-12 lg:gap-x-8">
        <div class="min-w-0 lg:col-span-7">
          <h2
            id="judul-modul"
            class="text-[clamp(2rem,4vw,3.25rem)]! leading-[1.05]! font-bold! tracking-[-0.03em]! wrap-break-word"
          >
            Pilih modul SIMBG
          </h2>
          <p class="mt-4! max-w-[44ch] text-base leading-relaxed text-muted-foreground">
            Akses ruang kerja operasional sesuai peran Anda, dari perencanaan dapur hingga pelaporan
            anggaran.
          </p>
        </div>

        <dl class="grid grid-cols-3 gap-4 self-end lg:col-span-5">
          <div
            v-for="fact in facts"
            :key="fact.label"
            class="min-w-0 border-t border-foreground pt-3"
          >
            <dt class="text-sm text-muted-foreground">{{ fact.label }}</dt>
            <dd class="m-0 mt-1 text-base font-bold text-foreground">{{ fact.value }}</dd>
          </div>
        </dl>
      </div>

      <ul class="mt-14 border-b border-border">
        <li v-for="module in moduleCatalog" :key="module.id" class="border-t border-border">
          <RouterLink
            :to="moduleEntry(module, sessionUser?.role)"
            class="group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-2 px-1 py-7 no-underline transition-colors duration-150 hover:bg-accent/60 active:bg-accent focus-visible:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3 lg:grid-cols-12 lg:gap-x-8"
          >
            <span class="text-sm font-semibold text-primary lg:col-span-2 lg:pt-2">
              {{ module.label }}
            </span>
            <ArrowUpRight
              class="col-start-2 row-start-1 size-6 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary motion-reduce:transition-none lg:col-start-12 lg:justify-self-end lg:pt-1"
              aria-hidden="true"
            />
            <h3
              class="col-span-2 text-2xl! leading-tight! font-bold! tracking-[-0.02em]! text-foreground sm:text-3xl! lg:col-span-4 lg:col-start-3 lg:row-start-1"
            >
              {{ module.name }}
            </h3>
            <span
              class="col-span-2 max-w-[48ch] text-base leading-relaxed text-muted-foreground lg:col-span-5 lg:col-start-7 lg:row-start-1 lg:pt-1"
            >
              {{ module.description }}
              <span class="mt-2 block text-sm text-foreground/70">{{
                moduleFeatures(module)
              }}</span>
            </span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>
