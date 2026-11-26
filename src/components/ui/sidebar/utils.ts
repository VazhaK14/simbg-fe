import type { ComputedRef, Ref } from 'vue'
import { createContext } from 'reka-ui'

export const [useSidebar, provideSidebarContext] = createContext<{
  id: string
  isMobile: ComputedRef<boolean>
  open: Ref<boolean>
  openMobile: Ref<boolean>
  setOpenMobile: (value: boolean) => void
  toggleSidebar: () => void
}>('Sidebar')
