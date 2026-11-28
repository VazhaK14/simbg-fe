<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { ModuleDefinition } from '@/modules/types'
import { sessionUser } from '@/shared/auth/session'

const props = defineProps<{
  module: ModuleDefinition
  path: string
  preview?: boolean
  collapsed?: boolean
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
  <div class="flex shrink-0 items-center gap-3 px-4 pt-5 pb-4">
    <span
      class="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground"
    >
      <component :is="module.icon" class="size-5" aria-hidden="true" />
    </span>
    <div
      class="w-44 shrink-0 transition-opacity duration-200 motion-reduce:transition-none"
      :class="collapsed ? 'opacity-0' : 'opacity-100'"
    >
      <span
        class="text-xs font-medium text-background/60"
        :class="preview ? 'block' : 'hidden lg:block'"
        >{{ module.label }}</span
      >
      <span class="block text-sm leading-snug font-semibold">{{ module.name }}</span>
    </div>
  </div>
  <nav
    :aria-label="preview ? `Pratinjau sidebar ${module.label}` : `Navigasi ${module.label}`"
    class="min-h-0 flex-1 space-y-4 overflow-x-clip overflow-y-auto px-3 pb-5"
  >
    <div v-for="(group, index) in groups" :key="group.label">
      <p class="relative mb-1.5! h-5 px-3.5 text-xs leading-5 font-medium text-background/55">
        <span
          class="whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none"
          :class="collapsed ? 'opacity-0' : 'opacity-100'"
          >{{ group.label }}</span
        >
        <span
          v-if="index > 0"
          class="absolute top-1/2 left-3 h-px w-6 bg-background/20 transition-opacity duration-200 motion-reduce:transition-none"
          :class="collapsed ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        />
      </p>
      <SidebarMenu>
        <SidebarMenuItem v-for="item in group.items" :key="item.label">
          <RouterLink v-if="item.to" v-slot="{ href, navigate }" :to="item.to" custom>
            <Tooltip :disabled="!collapsed" :delay-duration="150">
              <TooltipTrigger as-child>
                <SidebarMenuButton as-child :is-active="activePath === item.to">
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
                    <span
                      class="whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none"
                      :class="collapsed ? 'opacity-0' : 'opacity-100'"
                      >{{ item.label }}</span
                    >
                  </a>
                </SidebarMenuButton>
              </TooltipTrigger>
              <TooltipContent side="right">{{ item.label }}</TooltipContent>
            </Tooltip>
          </RouterLink>
          <div
            v-else
            class="flex min-h-11 items-start gap-3 px-3.5 py-2 text-sm text-background/50"
            :title="collapsed ? `${item.label} (belum tersedia)` : undefined"
          >
            <component :is="item.icon" class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div
              class="whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none"
              :class="collapsed ? 'opacity-0' : 'opacity-100'"
            >
              <span class="block leading-snug">{{ item.label }}</span>
              <span class="block text-xs">Belum tersedia</span>
            </div>
          </div>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  </nav>
  <slot name="kaki" />
</template>
