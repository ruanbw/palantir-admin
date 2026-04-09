import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberWithdrawalList',
    path: '/withdrawals',
    component: () => import('#/views/member-withdrawal/index.vue'),
    meta: {
      icon: 'lucide:wallet',
      order: 2,
      title: '提现管理',
    },
  },
];

export default routes;
