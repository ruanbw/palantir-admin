import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberList',
    path: '/member',
    component: () => import('#/views/member/index.vue'),
    meta: {
      affixTab: true,
      icon: 'lucide:users',
      order: 0,
      title: '会员管理',
    },
  },
];

export default routes;
