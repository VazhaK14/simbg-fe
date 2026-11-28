<script setup lang="ts">
import { ArrowLeftRight, MessageSquareText } from '@lucide/vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Mbg4PageHeader from '../components/Mbg4PageHeader.vue'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { sessionUser } from '@/shared/auth/session'
import { fetchMutasi } from '../api/api'
import { alasanMutasiSchema, jenisMutasiSchema } from '../api/schema'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import MasterDataListState from '../components/MasterDataListState.vue'
import MutasiStokTable from '../components/MutasiStokTable.vue'
import FilterField from '../components/FilterField.vue'
import Mbg4Toolbar from '../components/Mbg4Toolbar.vue'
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

function resetFilter() {
  void router.replace({
    query: { ...route.query, jenis: undefined, alasan: undefined },
  })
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
    <Mbg4Toolbar
      :aktif="Object.values(filter).filter(Boolean).length"
      label="Filter mutasi"
      @reset="resetFilter"
    >
      <FilterField :icon="ArrowLeftRight" label="Jenis" for="mutasi-jenis">
        <NativeSelect
          id="mutasi-jenis"
          :model-value="filter.jenis ?? ''"
          @update:model-value="setFilter('jenis', $event)"
        >
          <option value="">Semua jenis</option>
          <option v-for="item in jenisMutasiSchema.options" :key="item">{{ item }}</option>
        </NativeSelect>
      </FilterField>
      <FilterField :icon="MessageSquareText" label="Alasan" for="mutasi-alasan">
        <NativeSelect
          id="mutasi-alasan"
          :model-value="filter.alasan ?? ''"
          @update:model-value="setFilter('alasan', $event)"
        >
          <option value="">Semua alasan</option>
          <option v-for="item in alasanMutasiSchema.options" :key="item">{{ item }}</option>
        </NativeSelect>
      </FilterField>
    </Mbg4Toolbar>
    <MasterDataListState
      :pending="pending"
      :error="error"
      :has-rows="rows.length > 0"
      :jumlah="rows.length"
      empty-message="Tidak ada mutasi stok untuk ditampilkan"
      @retry="retry"
    >
      <MutasiStokTable :rows="rows" />
    </MasterDataListState>
  </section>
</template>
