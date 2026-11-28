<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronsUpDown, LogOut, UserRound, UsersRound } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import { labelRole } from '@/shared/auth/roles'
import { clearSession, sessionUser } from '@/shared/auth/session'

defineProps<{ collapsed?: boolean }>()

const router = useRouter()
const initials = computed(() =>
  (sessionUser.value?.nama ?? '')
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(''),
)
const role = computed(() => labelRole(sessionUser.value?.role))
const isAdmin = computed(() => sessionUser.value?.role === 'ADMIN')

function signOut() {
  clearSession()
  void router.push({ name: 'home' })
}

const item =
  'flex min-h-10 cursor-default items-center gap-3 rounded-xl px-3 text-sm outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0'
</script>

<template>
  <DropdownMenuRoot v-if="sessionUser">
    <DropdownMenuTrigger
      class="flex min-h-12 w-full items-center gap-3 rounded-2xl p-1.5 text-left transition-colors duration-150 outline-none hover:bg-background/10 focus-visible:ring-2 focus-visible:ring-secondary data-[state=open]:bg-background/10 motion-reduce:transition-none"
      :aria-label="`Akun ${sessionUser.nama}, ${role}`"
      :title="collapsed ? `${sessionUser.nama} (${role})` : undefined"
    >
      <span
        class="grid size-9 shrink-0 place-items-center rounded-xl bg-background/15 text-sm font-semibold"
        aria-hidden="true"
        >{{ initials || '?' }}</span
      >
      <span
        class="flex w-44 shrink-0 items-center gap-2 transition-opacity duration-200 motion-reduce:transition-none"
        :class="collapsed ? 'opacity-0' : 'opacity-100'"
        aria-hidden="true"
      >
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-semibold">{{ sessionUser.nama }}</span>
          <span class="block truncate text-xs text-background/60">{{ role }}</span>
        </span>
        <ChevronsUpDown class="size-4 shrink-0 text-background/60" />
      </span>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        :side="collapsed ? 'right' : 'top'"
        :align="collapsed ? 'end' : 'start'"
        :side-offset="10"
        class="z-50 w-64 rounded-2xl bg-popover p-1.5 text-popover-foreground shadow-2xl ring-1 ring-border duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
      >
        <DropdownMenuLabel class="flex items-center gap-3 px-2.5 py-2">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-sm font-semibold text-secondary-foreground"
            aria-hidden="true"
            >{{ initials || '?' }}</span
          >
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold">{{ sessionUser.nama }}</span>
            <span class="block truncate text-xs text-muted-foreground">{{ role }}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator class="mx-1.5 my-1 h-px bg-border" />
        <DropdownMenuItem disabled :class="item">
          <UserRound aria-hidden="true" />
          <span class="flex-1">Profil saya</span>
          <span class="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
            >Segera</span
          >
        </DropdownMenuItem>
        <DropdownMenuItem v-if="isAdmin" disabled :class="item">
          <UsersRound aria-hidden="true" />
          <span class="flex-1">Manajemen akun</span>
          <span class="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
            >Segera</span
          >
        </DropdownMenuItem>
        <DropdownMenuSeparator class="mx-1.5 my-1 h-px bg-border" />
        <DropdownMenuItem
          :class="[
            item,
            'text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive',
          ]"
          @select="signOut"
        >
          <LogOut aria-hidden="true" />Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
