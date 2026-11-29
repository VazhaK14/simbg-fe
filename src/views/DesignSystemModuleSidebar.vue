<script setup lang="ts">
import { computed, ref } from 'vue'
import ModuleSidebarContent from '@/components/elements/ModuleSidebarContent.vue'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { TooltipProvider } from '@/components/ui/tooltip'
import { moduleCatalog, type ModuleId } from '@/modules/catalog'

const selected = ref<ModuleId>('mbg2')
const module = computed(() => moduleCatalog.find(({ id }) => id === selected.value))
</script>

<template>
  <div class="mb-9">
    <h3>Sidebar modul</h3>
    <div class="mt-4 grid max-w-full gap-2 sm:w-80">
      <Label for="ds-module-sidebar">Pilih modul</Label>
      <NativeSelect id="ds-module-sidebar" v-model="selected">
        <option v-for="item in moduleCatalog" :key="item.id" :value="item.id">
          {{ item.label }} · {{ item.name }}
        </option>
      </NativeSelect>
    </div>
    <div
      v-if="module"
      :key="module.id"
      class="mt-4 flex max-h-[32rem] w-64 max-w-full flex-col overflow-hidden rounded-3xl bg-foreground text-background"
    >
      <TooltipProvider>
        <ModuleSidebarContent :module="module" :path="`/${module.id}`" preview />
      </TooltipProvider>
    </div>
  </div>
</template>
