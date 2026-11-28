<script setup lang="ts">
import { Check, ChevronsUpDown, UsersRound } from '@lucide/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, ref } from 'vue'
import { useRouter, type RouteLocationResolved } from 'vue-router'
import { Button } from '@/components/ui/button'
import { getErrorMessage, isAbortError } from '@/lib/errorHandler'
import { moduleCatalog, moduleEntry } from '@/modules/catalog'
import { loginDestination } from '@/shared/auth/redirect'
import { sessionUser, signIn, signInPending } from '@/shared/auth/session'

const password = 'ProfileDummy123!'
const accounts = [
  { role: 'ADMIN', label: 'Admin' },
  { role: 'KOORDINATOR_BGN', label: 'Koordinator BGN' },
  { role: 'KEPALA_SPPG', label: 'Kepala SPPG' },
  { role: 'AHLI_GIZI', label: 'Ahli Gizi' },
  { role: 'PETUGAS_SPPG', label: 'Petugas SPPG' },
  { role: 'OPERATOR_SEKOLAH', label: 'Operator Sekolah' },
]

const router = useRouter()
const open = ref(false)
const switching = ref(false)
const error = ref('')
const activeRole = computed(() => sessionUser.value?.role)
const activeLabel = computed(
  () => accounts.find(({ role }) => role === activeRole.value)?.label ?? activeRole.value,
)

function destinationFor(role: string) {
  const current = router.currentRoute.value
  const target =
    current.name === 'login' || current.name === 'session-unavailable'
      ? router.resolve(loginDestination(current.query.redirect))
      : current
  const canOpen = (route: Pick<RouteLocationResolved, 'meta'>) =>
    !route.meta.roles || route.meta.roles.includes(role)

  if (canOpen(target)) return target.fullPath

  const module = moduleCatalog.find(({ id }) => target.matched[0]?.path === `/${id}`)
  if (!module) return '/'
  const entry = router.resolve(moduleEntry(module, role))
  return canOpen(entry) ? entry.fullPath : '/'
}

async function switchAccount(role: string) {
  if (switching.value || signInPending.value) return
  switching.value = true
  error.value = ''
  try {
    const profile = await signIn(`dummy_${role.toLowerCase()}`, password)
    const destination = destinationFor(profile.role)
    if (destination !== router.currentRoute.value.fullPath) await router.replace(destination)
    open.value = false
  } catch (cause) {
    if (!isAbortError(cause)) error.value = getErrorMessage(cause)
  } finally {
    switching.value = false
  }
}
</script>

<template>
  <div
    class="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 max-w-[calc(100vw-2rem)] max-[600px]:bottom-[max(3.25rem,env(safe-area-inset-bottom))]"
  >
    <PopoverRoot v-model:open="open">
      <PopoverTrigger as-child>
        <Button type="button" class="h-11 max-w-full rounded-full px-4 shadow-md">
          <UsersRound aria-hidden="true" />
          <span>{{ switching ? 'Sedang masuk…' : 'Ganti akun' }}</span>
          <span v-if="activeLabel" class="truncate border-s border-current/30 ps-2 font-normal">
            {{ activeLabel }}
          </span>
          <ChevronsUpDown aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          side="top"
          align="end"
          :side-offset="8"
          :collision-padding="12"
          class="z-40 max-h-(--reka-popover-content-available-height) w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-card p-2 text-card-foreground shadow-lg"
        >
          <p class="px-3 py-2 text-sm font-semibold">Ganti akun dummy</p>
          <ul class="grid gap-0.5" :aria-busy="switching">
            <li v-for="account in accounts" :key="account.role">
              <Button
                type="button"
                variant="ghost"
                class="h-10 w-full justify-between px-3"
                :class="activeRole === account.role ? 'bg-accent text-accent-foreground' : ''"
                :disabled="switching || signInPending"
                @click="switchAccount(account.role)"
              >
                {{ account.label }}
                <template v-if="activeRole === account.role">
                  <Check aria-hidden="true" />
                  <span class="sr-only">(role aktif)</span>
                </template>
              </Button>
            </li>
          </ul>
          <p
            v-if="error"
            role="alert"
            class="mt-2 border-t border-border px-3 py-2 text-sm text-destructive"
          >
            {{ error }}
          </p>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>
