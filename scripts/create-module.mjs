import { lstat, mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const usage = 'npm run module:create -- <nama-kebab-case> [--dry-run]'
const modulesRoot = fileURLToPath(new URL('../src/modules/', import.meta.url))

function scaffold(name) {
  const nameParts = name.split('-').map((part) => part[0].toUpperCase() + part.slice(1))
  const title = nameParts.join(' ')
  const componentName = nameParts.join('')
  const route = `/modul/${name}`
  const routeExample = [
    '{',
    `  path: '${route}',`,
    `  name: 'modul-${name}',`,
    `  component: () => import('@/modules/${name}/index.vue'),`,
    `  meta: { pageTitle: '${title}' },`,
    '},',
  ].join('\n')

  return {
    routeExample,
    files: {
      'const.ts': `export const MODULE_NAME = '${title}'
export const MODULE_API_PATH = '/${name}'
`,
      'api/schema.ts': `import { z } from 'zod'

export const itemSchema = z.object({
  id: z.string(),
  nama: z.string(),
})

export const daftarSchema = itemSchema.array()
`,
      'interface.ts': `import type { z } from 'zod'
import type { daftarSchema, itemSchema } from './api/schema'

export type ${componentName}Item = z.infer<typeof itemSchema>
export type ${componentName}List = z.infer<typeof daftarSchema>
`,
      'api/api.ts': `import { buatHttp } from '@/shared/api/http'
import { MODULE_API_PATH } from '../const'
import { daftarSchema } from './schema'

const request = buatHttp('/api')

export function fetchList(signal?: AbortSignal) {
  return request({ path: MODULE_API_PATH, schema: daftarSchema, signal })
}
`,
      'index.vue': `<script setup lang="ts">
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { MODULE_NAME } from './const'
import ${componentName}ListSection from './sections/${componentName}ListSection.vue'

defineOptions({ name: '${componentName}Module' })
</script>

<template>
  <section>
    <KepalaHalaman :judul="MODULE_NAME" />
    <${componentName}ListSection />
  </section>
</template>
`,
      [`components/${componentName}Item.vue`]: `<script setup lang="ts">
import type { ${componentName}Item } from '../interface'

defineProps<{ item: ${componentName}Item }>()
</script>

<template>
  <li class="rounded-md border bg-card p-4">{{ item.nama }}</li>
</template>
`,
      [`sections/${componentName}ListSection.vue`]: `<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { fetchList } from '../api/api'
import ${componentName}Item from '../components/${componentName}Item.vue'
import type { ${componentName}List } from '../interface'

const daftar = ref<${componentName}List>([])
const memuat = ref(true)
const galat = ref('')
const controller = new AbortController()

async function loadList() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await fetchList(controller.signal)
  } catch (error) {
    if (!controller.signal.aborted) galat.value = getErrorMessage(error)
  } finally {
    memuat.value = false
  }
}

onMounted(loadList)
onUnmounted(() => controller.abort())
</script>

<template>
  <div>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" :pesan="galat">
      <Button variant="outline" @click="loadList">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="daftar.length === 0" jenis="kosong" />
    <ul v-else class="space-y-2">
      <${componentName}Item v-for="item in daftar" :key="item.id" :item="item" />
    </ul>
  </div>
</template>
`,
    },
  }
}

async function createModule(args) {
  const names = args.filter((arg) => arg !== '--dry-run')
  const [name] = names
  if (names.length !== 1 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error('Gunakan satu nama modul dengan format kebab-case.')
  }

  const target = path.join(modulesRoot, name)
  try {
    await lstat(target)
    throw new Error(`Modul "${name}" sudah ada.`)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  const { routeExample, files } = scaffold(name)
  if (args.includes('--dry-run')) {
    console.log(`Rencana pembuatan modul "${name}"`)
  } else {
    const temp = await mkdtemp(path.join(modulesRoot, `.${name}-`))
    try {
      for (const [relative, content] of Object.entries(files)) {
        const file = path.join(temp, relative)
        await mkdir(path.dirname(file), { recursive: true })
        await writeFile(file, content, { flag: 'wx' })
      }
      await rename(temp, target)
    } finally {
      await rm(temp, { recursive: true, force: true })
    }
    console.log(`Modul "${name}" dibuat.`)
  }

  for (const file of Object.keys(files)) console.log(`  src/modules/${name}/${file}`)
  console.log(`\nTambahkan rute ini ke routes di src/router/index.ts\n\n${routeExample}`)
}

try {
  await createModule(process.argv.slice(2))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  console.error(usage)
  process.exitCode = 1
}
