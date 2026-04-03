import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'ProductList',
    path: '/products',
    component: () => import('#/views/products/index.vue'),
    meta: {
      icon: 'lucide:shopping-bag',
      order: 0,
      title: '商品列表',
    },
  },
];

export default routes;
