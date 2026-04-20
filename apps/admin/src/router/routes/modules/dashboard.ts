import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'Analytics',
    path: '/analytics',
    component: () => import('#/views/dashboard/analytics/index.vue'),
    meta: {
      authority: ['system'],
      order: 0,
      icon: 'lucide:area-chart',
      title: '主页统计',
    },
  },
];

export default routes;
