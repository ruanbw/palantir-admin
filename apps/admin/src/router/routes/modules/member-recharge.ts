import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberRechargeList',
    path: '/member-recharges',
    component: () => import('#/views/member-recharge/index.vue'),
    meta: {
      icon: 'lucide:banknote',
      order: 1,
      title: '充值记录',
    },
  },
];

export default routes;
