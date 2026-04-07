import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'VipLevelList',
    path: '/vip-level',
    component: () => import('#/views/vip-level/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:badge-check',
      order: 1,
      title: 'VIP等级管理',
    },
  },
];

export default routes;
