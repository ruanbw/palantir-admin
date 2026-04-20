import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'AnnouncementList',
    path: '/announcements',
    component: () => import('#/views/announcements/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:megaphone',
      order: 0,
      title: '公告管理',
    },
  },
];

export default routes;
