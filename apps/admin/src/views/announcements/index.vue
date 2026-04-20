<script lang="ts" setup>
import type { AnnouncementApi } from '#/api';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Popconfirm, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteAnnouncement, pageAnnouncements } from '#/api';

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
          const res = await pageAnnouncements({
            current: page.currentPage,
            size: page.pageSize,
            status: formValues?.status,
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

function onEdit(row: AnnouncementApi.AnnouncementPageVo) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: AnnouncementApi.AnnouncementPageVo) {
  const key = 'announcement_delete_msg';
  message.loading({ content: '删除中...', duration: 0, key });
  deleteAnnouncement(row.id)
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
    <Grid table-title="公告管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增
        </Button>
      </template>

      <template #status_tag="{ row }">
        <Tag :color="row.status === 1 ? 'green' : 'default'">
          {{ row.status === 1 ? '已发布' : '草稿' }}
        </Tag>
      </template>

      <template #announcement_operation="{ row }">
        <div class="flex-center gap-2">
          <Button size="small" type="link" @click="onEdit(row)">编辑</Button>
          <Popconfirm title="确定删除该公告吗？" @confirm="onDelete(row)">
            <Button danger size="small" type="link">删除</Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </Page>
</template>
