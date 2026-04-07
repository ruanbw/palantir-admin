import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'CustomerServiceLinkList',
    path: '/customer-service-links',
    component: () => import('#/views/customer-service-link/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:headphones',
      order: 2,
      title: '客服链接',
    },
  },
];

export default routes;
