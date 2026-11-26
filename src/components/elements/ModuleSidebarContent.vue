<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import type { ModuleDefinition } from '@/modules/types'
import { sessionUser } from '@/shared/auth/session'

const props = defineProps<{
  module: ModuleDefinition
  path: string
  preview?: boolean
}>()

const emit = defineEmits<{ navigate: [] }>()
const groups = computed(() =>
  props.module.navigation
    .map((group) => ({
      ...group,
      items: group.items.filter(
        ({ roles }) =>
          props.preview || !roles || (sessionUser.value && roles.includes(sessionUser.value.role)),
      ),
    }))
    .filter(({ items }) => items.length > 0),
)
const currentPath = computed(() => props.path.replace(/\/$/, ''))
const activePath = computed(() =>
  groups.value
    .flatMap((group) => group.items)
    .reduce<string | undefined>((active, { to }) => {
      if (!to) return active
      const match =
        currentPath.value === to ||
        (to !== `/${props.module.id}` && currentPath.value.startsWith(`${to}/`))

      return match && (!active || to.length > active.length) ? to : active
    }, undefined),
)
</script>

<template>
  <div class="flex shrink-0 items-center gap-3 border-b border-sidebar-border px-4 py-4">
    <span
      class="grid size-10 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
    >
      <component :is="module.icon" class="size-5" aria-hidden="true" />
    </span>
    <div>
      <span
        class="text-xs font-semibold text-muted-foreground"
        :class="preview ? 'block' : 'hidden lg:block'"
        >{{ module.label }}</span
      >
      <span class="block text-sm leading-snug font-bold">{{ module.name }}</span>
    </div>
  </div>
  <nav
    :aria-label="preview ? `Pratinjau sidebar ${module.label}` : `Navigasi ${module.label}`"
    class="min-h-0 flex-1 space-y-5 overflow-y-auto p-3 pb-5"
  >
    <div v-for="group in groups" :key="group.label">
      <p class="mb-1! px-2.5 text-xs font-semibold text-muted-foreground">{{ group.label }}</p>
      <SidebarMenu>
        <SidebarMenuItem v-for="item in group.items" :key="item.label">
          <RouterLink v-if="item.to" v-slot="{ href, navigate }" :to="item.to" custom>
            <SidebarMenuButton
              as-child
              :is-active="activePath === item.to"
              class="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground"
            >
              <a
                :href="href"
                :aria-current="
                  activePath === item.to
                    ? currentPath === item.to
                      ? 'page'
                      : 'location'
                    : undefined
                "
                @click="navigate"
                @click.exact="emit('navigate')"
              >
                <component :is="item.icon" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </a>
            </SidebarMenuButton>
          </RouterLink>
          <div
            v-else
            class="flex min-h-11 items-start gap-2.5 px-2.5 py-2 text-sm text-muted-foreground"
          >
            <component :is="item.icon" class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div>
              <span class="block leading-snug">{{ item.label }}</span>
              <span class="block text-xs">Belum tersedia</span>
            </div>
          </div>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  </nav>
</template>
