import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberWithdrawConfigRequestList',
    path: '/member-withdraw-config-requests',
    component: () => import('#/views/member-withdraw-config-request/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:wallet',
      order: 4,
      title: '钱包设置',
    },
  },
];

export default routes;
