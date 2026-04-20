import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'SystemUser',
    path: '/system/user',
    component: () => import('#/views/system/user/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:users',
      order: 100,
      title: '代理账号',
    },
  },
  {
    name: 'SystemAgentLoginRequests',
    path: '/system/agent-login-requests',
    component: () => import('#/views/system/agent-login-requests/index.vue'),
    meta: {
      authority: ['system'],
      hideInBreadcrumb: true,
      hideInMenu: true,
      hideInTab: true,
      icon: 'lucide:log-in',
      order: 101,
      title: '代理登录审核',
    },
  },
  {
    name: 'SystemOperationLog',
    path: '/system/operation-log',
    component: () => import('#/views/system/operation-log/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:file-text',
      order: 102,
      title: '日志记录',
    },
  },
];

export default routes;
