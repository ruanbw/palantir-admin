import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'MemberRechargeAddressChangeRequestList',
    path: '/member-recharge-address-change-requests',
    component: () =>
      import('#/views/member-recharge-address-change-request/index.vue'),
    meta: {
      icon: 'lucide:refresh-cw',
      order: 3,
      title: '充值地址变更申请',
    },
  },
];

export default routes;
