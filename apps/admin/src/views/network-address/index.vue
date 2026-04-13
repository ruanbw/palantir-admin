<script lang="ts" setup>
import type { NetworkAddressApi } from '#/api';

import { onMounted } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Popconfirm } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteNetworkAddress, pageNetworkAddresses } from '#/api';
import { useNetworkAddressCatalog } from '#/composables/useNetworkAddressCatalog';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const { ensureLoaded, networkOptions, rows } = useNetworkAddressCatalog();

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
          const res = await pageNetworkAddresses({
            current: page.currentPage,
            size: page.pageSize,
            network: formValues?.network,
            address: formValues?.address,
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

function onEdit(row: NetworkAddressApi.NetworkAddressPageVo) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: NetworkAddressApi.NetworkAddressPageVo) {
  const key = 'network_address_delete_msg';
  message.loading({ content: '删除中...', duration: 0, key });
  deleteNetworkAddress(row.id)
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

onMounted(async () => {
  await ensureLoaded();
  const seen = new Set<string>();
  const addressOptions: { label: string; value: string }[] = [];
  for (const r of rows.value) {
    const addr = r.address?.trim() ?? '';
    if (!addr || seen.has(addr)) continue;
    seen.add(addr);
    addressOptions.push({ label: addr, value: addr });
  }
  gridApi.setState({
    formOptions: {
      schema: useGridFormSchema(networkOptions.value, addressOptions),
    },
  });
});
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="gridApi.query" />
    <Grid table-title="网络地址管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增
        </Button>
      </template>
      <template #network_address_operation="{ row }">
        <div class="flex-center gap-2">
          <Button size="small" type="link" @click="onEdit(row)">编辑</Button>
          <Popconfirm title="确定删除该网络地址吗？" @confirm="onDelete(row)">
            <Button danger size="small" type="link">删除</Button>
          </Popconfirm>
        </div>
      </template>
    </Grid>
  </Page>
</template>
