<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { moduleCatalog, moduleEntry, type ModuleDefinition } from '@/modules/catalog'
import { sessionUser } from '@/shared/auth/session'

function moduleFeatures(module: ModuleDefinition) {
  const items = module.navigation
    .flatMap((group) => group.items)
    .map((item) => item.label)
    .filter((label) => label !== 'Beranda')
  return {
    visible: items.slice(0, 3),
    remaining: Math.max(0, items.length - 3),
  }
}

function bentoSpan(index: number) {
  if (index < 2) return 'lg:col-span-3'
  if (index === 4) return 'sm:col-span-2 lg:col-span-2'
  return 'lg:col-span-2'
}
</script>

<template>
  <section id="modul" aria-labelledby="judul-modul" class="scroll-mt-20">
    <div class="mx-auto max-w-300 px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
      <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p class="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
            Ekosistem Modul
          </p>
          <h2 id="judul-modul" class="mt-2! text-2xl! font-bold! tracking-[-0.03em]! sm:text-3xl!">
            Pilih modul SIMBG
          </h2>
        </div>
        <p class="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
          Akses ruang kerja operasional sesuai peran Anda, dari perencanaan dapur hingga pelaporan
          anggaran.
        </p>
      </div>

      <ul class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <li
          v-for="(module, index) in moduleCatalog"
          :key="module.id"
          :class="bentoSpan(index)"
        >
          <RouterLink
            :to="moduleEntry(module, sessionUser?.role)"
            class="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 no-underline shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring sm:p-6"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                <span
                  class="grid size-11 shrink-0 place-items-center rounded-xl border border-border/80 bg-accent/80 text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <component :is="module.icon" class="size-5" aria-hidden="true" />
                </span>
                <div>
                  <span class="block font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    0{{ index + 1 }} · {{ module.label }}
                  </span>
                </div>
              </div>

              <span
                class="grid size-8 shrink-0 place-items-center rounded-full border border-border/80 bg-background text-muted-foreground transition-all duration-200 group-hover:border-primary/40 group-hover:bg-accent group-hover:text-primary"
              >
                <ArrowUpRight
                  class="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <h3 class="mt-5! text-lg! font-bold! tracking-tight text-foreground sm:text-xl!">
              {{ module.name }}
            </h3>
            <p class="mt-2! text-sm leading-relaxed text-muted-foreground">
              {{ module.description }}
            </p>

            <div class="mt-auto pt-5">
              <div class="flex flex-wrap gap-1.5 border-t border-border/70 pt-4">
                <span
                  v-for="feature in moduleFeatures(module).visible"
                  :key="feature"
                  class="rounded-md bg-muted/85 px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors group-hover:bg-accent/70 group-hover:text-accent-foreground"
                >
                  {{ feature }}
                </span>
                <span
                  v-if="moduleFeatures(module).remaining > 0"
                  class="rounded-md bg-background px-2 py-1 font-mono text-[11px] font-medium text-muted-foreground"
                >
                  +{{ moduleFeatures(module).remaining }}
                </span>
              </div>
            </div>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>
