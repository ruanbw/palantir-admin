<script lang="ts" setup>
import type { ProductApi } from '#/api';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Popconfirm } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteProduct, pageProducts } from '#/api';
import { useFileUrl } from '#/composables/file';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

function getPreviewImageUrl(previewImage?: null | string) {
  if (!previewImage) return '';
  const baseUrl = import.meta.env.VITE_GLOB_FILE_URL;
  const value = String(previewImage);

  // 兼容接口返回已拼接后的完整 URL 的情况
  if (baseUrl && value.startsWith(String(baseUrl))) return value;

  return useFileUrl(value);
}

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
          const res = await pageProducts({
            current: page.currentPage,
            size: page.pageSize,
            productName: formValues?.productName,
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

function onEdit(row: ProductApi.ProductPageVo) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: ProductApi.ProductPageVo) {
  const key = 'product_delete_msg';
  message.loading({ content: '删除中...', duration: 0, key });
  deleteProduct(row.id)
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
    <Grid table-title="商品管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增
        </Button>
      </template>

      <template #product_preview_image="{ row }">
        <img
          v-if="row.previewImage"
          :src="getPreviewImageUrl(row.previewImage)"
          class="size-10 rounded-sm object-cover"
        />
        <span v-else>-</span>
      </template>

      <template #product_operation="{ row }">
        <div class="flex-center gap-2">
          <Button size="small" type="link" @click="onEdit(row)">编辑</Button>
          <Popconfirm title="确定删除该商品吗？" @confirm="onDelete(row)">
            <Button danger size="small" type="link">删除</Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </Page>
</template>
