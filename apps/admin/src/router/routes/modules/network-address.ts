import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'NetworkAddressList',
    path: '/network-addresses',
    component: () => import('#/views/network-address/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:network',
      order: 3,
      title: '网络地址',
    },
  },
];

export default routes;

