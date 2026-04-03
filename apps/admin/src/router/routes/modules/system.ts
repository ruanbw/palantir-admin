import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'SystemManagement',
    path: '/system',
    meta: {
      icon: 'lucide:shield',
      order: 100,
      title: '系统管理',
    },
    children: [
      {
        name: 'SystemUser',
        path: '/system/user',
        component: () => import('#/views/system/user/index.vue'),
        meta: {
          icon: 'lucide:users',
          order: 0,
          title: '用户管理',
        },
      },
      {
        name: 'SystemAgentLoginRequests',
        path: '/system/agent-login-requests',
        component: () => import('#/views/system/agent-login-requests/index.vue'),
        meta: {
          icon: 'lucide:log-in',
          order: 2,
          title: '代理登录审核',
        },
      },
      {
        name: 'SystemRole',
        path: '/system/role',
        component: () => import('#/views/system/role/index.vue'),
        meta: {
          icon: 'lucide:user-cog',
          order: 3,
          title: '角色管理',
        },
      },
      {
        name: 'SystemPermission',
        path: '/system/permission',
        component: () => import('#/views/system/permission/index.vue'),
        meta: {
          icon: 'lucide:key',
          order: 4,
          title: '权限管理',
        },
      },
      {
        name: 'SystemOperationLog',
        path: '/system/operation-log',
        component: () => import('#/views/system/operation-log/index.vue'),
        meta: {
          icon: 'lucide:file-text',
          order: 5,
          title: '操作日志',
        },
      },
    ],
  },
];

export default routes;
