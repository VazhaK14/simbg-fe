import { createRouter, createWebHistory } from 'vue-router'
import { modul } from '@/modules'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...modul.flatMap((m) => m.routes),
    {
      path: '/:semua(.*)*',
      name: 'tidak-ditemukan',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router