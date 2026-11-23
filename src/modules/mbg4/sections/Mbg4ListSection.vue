<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { fetchList } from '../api/api'
import Mbg4Item from '../components/Mbg4Item.vue'
import type { Mbg4List } from '../interface'

const daftar = ref<Mbg4List>([])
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
      <Mbg4Item v-for="item in daftar" :key="item.id" :item="item" />
    </ul>
  </div>
</template>
