<script lang="ts" setup>
import type { VipLevelApi } from '#/api';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Popconfirm } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteVipLevel, pageVipLevels } from '#/api';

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
          const res = await pageVipLevels({
            current: page.currentPage,
            size: page.pageSize,
            levelLabel: formValues?.levelLabel,
            remark: formValues?.remark,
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

function onEdit(row: VipLevelApi.VipLevelPageVo) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: VipLevelApi.VipLevelPageVo) {
  const key = 'vip_level_delete_msg';
  message.loading({ content: '删除中...', duration: 0, key });
  deleteVipLevel(row.id)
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
    <Grid table-title="VIP等级管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增
        </Button>
      </template>
      <template #vip_level_operation="{ row }">
        <div class="flex items-center justify-center gap-2">
          <Button size="small" type="link" @click="onEdit(row)">编辑</Button>
          <Popconfirm title="确定删除该VIP等级吗？" @confirm="onDelete(row)">
            <Button danger size="small" type="link">删除</Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </Page>
</template>

