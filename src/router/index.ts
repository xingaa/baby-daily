import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/home/index.vue'),
      meta: { title: '首页' }
    },
    {
      path: '/logs',
      name: 'logs',
      component: () => import('@/views/logs/index.vue'),
      meta: { title: '记录' }
    },
    {
      path: '/trends',
      name: 'trends',
      component: () => import('@/views/trends/index.vue'),
      meta: { title: '趋势' }
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/profile/index.vue'),
      meta: { title: '我的' }
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? '宝宝日常记录'} | 宝宝日常记录`
})

export default router
