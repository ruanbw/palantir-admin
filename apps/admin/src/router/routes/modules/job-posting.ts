import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'JobPostingList',
    path: '/job-postings',
    component: () => import('#/views/job-posting/index.vue'),
    meta: {
      icon: 'lucide:briefcase',
      order: 2,
      title: '岗位发布',
    },
  },
];

export default routes;
