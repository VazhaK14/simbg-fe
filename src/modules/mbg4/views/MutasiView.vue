<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { sessionUser } from '@/shared/auth/session'
import { fetchMutasi } from '../api/api'
import { alasanMutasiSchema, jenisMutasiSchema } from '../api/schema'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import MutasiStokTable from '../components/MutasiStokTable.vue'
import { stockWriteRoles } from '../module'
import { bacaFilterStok } from '../stok'

const route = useRoute()
const router = useRouter()
const filter = computed(() => ({
  jenis: jenisMutasiSchema.safeParse(route.query.jenis).data,
  alasan: alasanMutasiSchema.safeParse(route.query.alasan).data,
}))

function setFilter(key: keyof typeof filter.value, value: unknown) {
  void router.replace({ query: { ...route.query, [key]: bacaFilterStok(value) || undefined } })
}

const filterKey = computed(() => JSON.stringify(filter.value))
const { data, error, pending, retry } = useMbg4ScopedResource(async (signal) => {
  const key = filterKey.value
  return { key, rows: await fetchMutasi(filter.value, signal) }
})
const rows = computed(() => {
  const result = data.value
  return result?.key === filterKey.value ? result.rows : []
})
</script>

<template>
  <section class="space-y-5">
    <Mbg4PageHeader judul="Riwayat Mutasi Stok">
      <Button v-if="stockWriteRoles.includes(sessionUser?.role ?? '')" as-child>
        <RouterLink :to="{ name: 'mbg4-mutasi-penyesuaian' }">Penyesuaian Stok</RouterLink>
      </Button>
    </Mbg4PageHeader>
    <div
      class="grid gap-4 rounded-lg bg-muted/70 p-4 [&_input]:bg-background [&_select]:bg-background [&_textarea]:bg-background sm:grid-cols-[minmax(0,14rem)_minmax(0,16rem)]"
    >
      <div class="grid gap-2">
        <Label for="mutasi-jenis">Jenis</Label>
        <NativeSelect
          id="mutasi-jenis"
          :model-value="filter.jenis ?? ''"
          @update:model-value="setFilter('jenis', $event)"
        >
          <option value="">Semua jenis</option>
          <option v-for="item in jenisMutasiSchema.options" :key="item">{{ item }}</option>
        </NativeSelect>
      </div>
      <div class="grid gap-2">
        <Label for="mutasi-alasan">Alasan</Label>
        <NativeSelect
          id="mutasi-alasan"
          :model-value="filter.alasan ?? ''"
          @update:model-value="setFilter('alasan', $event)"
        >
          <option value="">Semua alasan</option>
          <option v-for="item in alasanMutasiSchema.options" :key="item">{{ item }}</option>
        </NativeSelect>
      </div>
    </div>
    <MasterDataListState
      :pending="pending"
      :error="error"
      :has-rows="rows.length > 0"
      empty-message="Tidak ada mutasi stok untuk ditampilkan"
      @retry="retry"
    >
      <MutasiStokTable :rows="rows" />
    </MasterDataListState>
  </section>
</template>
