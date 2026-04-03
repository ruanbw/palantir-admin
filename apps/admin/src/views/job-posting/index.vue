<script lang="ts" setup>
import type { JobPostingApi } from '#/api/core/job-posting';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Popconfirm } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteJobPosting,
  getJobPostingById,
  pageJobPostings,
} from '#/api/core/job-posting';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }: any, formValues: any) => {
          const res = await pageJobPostings({
            current: page.currentPage,
            size: page.pageSize,
            title: formValues?.title,
            status: formValues?.status,
            department: formValues?.department,
          });
          return { items: res.records, total: res.total };
        },
      },
    },
    rowConfig: { keyField: 'id' },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
  },
});

async function onEdit(row: JobPostingApi.JobPostingPageVo) {
  const key = 'job_posting_load_detail';
  message.loading({ content: '加载详情…', duration: 0, key });
  try {
    const detail = await getJobPostingById(row.id);
    message.destroy(key);
    formDrawerApi.setData(detail).open();
  } catch {
    message.destroy(key);
  }
}

function onDelete(row: JobPostingApi.JobPostingPageVo) {
  const key = 'job_posting_delete_msg';
  message.loading({ content: '删除中...', duration: 0, key });
  deleteJobPosting(row.id)
    .then(() => {
      message.success({ content: '删除成功', key });
      gridApi.query();
    })
    .catch(() => {
      message.destroy(key);
    });
}

function onCreate() {
  formDrawerApi.setData({}).open();
}
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="gridApi.query" />
    <Grid table-title="岗位发布（加入我们）">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增
        </Button>
      </template>

      <template #job_posting_operation="{ row }">
        <div class="flex-center gap-2">
          <Button size="small" type="link" @click="onEdit(row)"> 编辑 </Button>
          <Popconfirm title="确定删除该岗位吗？" @confirm="onDelete(row)">
            <Button danger size="small" type="link"> 删除 </Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </Page>
</template>
