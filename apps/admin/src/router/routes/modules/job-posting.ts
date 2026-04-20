import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'JobPostingList',
    path: '/job-postings',
    component: () => import('#/views/job-posting/index.vue'),
    meta: {
      authority: ['system'],
      icon: 'lucide:briefcase',
      order: 2,
      title: '招聘管理',
    },
  },
];

export default routes;
