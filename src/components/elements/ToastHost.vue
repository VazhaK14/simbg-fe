<script setup lang="ts">
import { CircleAlert, CircleCheck } from '@lucide/vue'
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

const dev = import.meta.env.DEV

const toastOptions = {
  closeButtonAriaLabel: 'Tutup notifikasi',
  classes: {
    toast:
      'gap-2.5! border-border! bg-card! p-3! text-sm! text-card-foreground! shadow-md! rounded-lg! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-ring!',
    closeButton:
      'static! order-1 ms-auto size-8! shrink-0 rounded-sm! border-0! bg-transparent! text-muted-foreground! transform-none! hover:bg-accent! hover:text-foreground! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-ring!',
  },
}
</script>

<template>
  <Toaster
    class="font-sans!"
    container-aria-label="Notifikasi"
    position="bottom-right"
    theme="light"
    close-button
    :duration="4500"
    :gap="10"
    :offset="dev ? { bottom: 72, right: 24 } : 24"
    :mobile-offset="dev ? { bottom: 108, right: 16, left: 16 } : 16"
    :toast-options="toastOptions"
  >
    <template #success-icon>
      <CircleCheck class="size-4 text-primary" aria-hidden="true" />
    </template>
    <template #error-icon>
      <CircleAlert class="size-4 text-destructive" aria-hidden="true" />
    </template>
  </Toaster>
</template>
