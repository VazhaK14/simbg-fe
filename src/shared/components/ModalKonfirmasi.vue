<script setup lang="ts">
withDefaults(
  defineProps<{
    tampil: boolean
    judul: string
    pesan: string
    labelYa?: string
    labelBatal?: string
    bahaya?: boolean
    memproses?: boolean
  }>(),
  { labelYa: 'Ya, lanjutkan', labelBatal: 'Batal', bahaya: false, memproses: false },
)

defineEmits<{
  konfirmasi: []
  batal: []
}>()
</script>

<template>
  <div v-if="tampil" class="latar-modal" @click.self="$emit('batal')">
    <div class="modal" role="dialog" aria-modal="true" :aria-label="judul">
      <h2>{{ judul }}</h2>
      <p class="modal__isi">{{ pesan }}</p>
      <div class="modal__aksi">
        <button type="button" class="tombol" :disabled="memproses" @click="$emit('batal')">
          {{ labelBatal }}
        </button>
        <button
          type="button"
          class="tombol"
          :class="bahaya ? 'tombol--aksen' : 'tombol--utama'"
          :disabled="memproses"
          @click="$emit('konfirmasi')"
        >
          {{ memproses ? 'Memproses...' : labelYa }}
        </button>
      </div>
    </div>
  </div>
</template>
