import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'PublicConfig',
    path: '/public-config',
    component: () => import('#/views/public-config/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:settings-2',
      order: 50,
      title: '公共配置',
    },
  },
];

export default routes;
