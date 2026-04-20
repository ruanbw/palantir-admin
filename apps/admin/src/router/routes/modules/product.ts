import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'ProductList',
    path: '/products',
    component: () => import('#/views/products/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:shopping-bag',
      order: 0,
      title: '商品管理',
    },
  },
];

export default routes;
