<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'

// fallback = halaman induk. Detail Menu -> '/mbg1/menu-siklus', Daftar Menu -> '/mbg1'
const props = withDefaults(defineProps<{ fallback?: string }>(), {
  fallback: '/mbg1',
})

const router = useRouter()

// Selalu ke halaman induk. replace supaya halaman yang ditinggalkan tidak tertinggal di riwayat.
function kembali() {
  router.replace(props.fallback)
}
</script>

<template>
  <Button
    type="button"
    size="icon"
    class="mb-5 size-9 shrink-0 rounded-full"
    aria-label="Kembali"
    @click="kembali"
  >
    <ArrowLeft class="size-4" />
  </Button>
</template>