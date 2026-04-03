import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberWithdrawConfigRequestList',
    path: '/member-withdraw-config-requests',
    component: () =>
      import('#/views/member-withdraw-config-request/index.vue'),
    meta: {
      icon: 'lucide:wallet',
      order: 4,
      title: '钱包设置申请',
    },
  },
];

export default routes;
