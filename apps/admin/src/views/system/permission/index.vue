<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { PermissionApi } from '#/api/core/permission';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';

import { Button, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deletePermissionApi, getPermissionTreeApi } from '#/api';

import { useColumns } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

function onActionClick({
  code,
  row,
}: OnActionClickParams<PermissionApi.Permission>) {
  switch (code) {
    case 'append': {
      onAppend(row);
      break;
    }
    case 'delete': {
      onDelete(row);
      break;
    }
    case 'edit': {
      onEdit(row);
      break;
    }
    default: {
      break;
    }
  }
}

function onEdit(row: PermissionApi.Permission) {
  formDrawerApi.setData(row).open();
}

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onAppend(row: PermissionApi.Permission) {
  formDrawerApi.setData({ parentId: row.id }).open();
}

const [modal] = Modal.useModal();
function onDelete(row: PermissionApi.Permission) {
  modal.confirm({
    title: '警告',
    content: `删除后数据不可恢复，确认删除【${row.title || row.name}】的权限吗？`,
    type: 'warning',
    onOk: async () => {
      await deletePermissionApi(row.id!);
      await gridApi.reload();
    },
    onCancel: () => {
      return false;
    },
  });
}

const gridOptions: DeepPartial<VxeTableGridOptions<PermissionApi.Permission>> =
  {
    columns: useColumns(onActionClick),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: async (_params: any) => {
          return await getPermissionTreeApi();
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      zoom: true,
    },
    treeConfig: {
      parentField: 'parentId',
      rowField: 'id',
      transform: false,
    },
  };

const [Grid, gridApi] = useVbenVxeGrid<PermissionApi.Permission>({
  gridOptions,
});

function onRefresh() {
  gridApi.query();
}

function expandAll() {
  gridApi.grid?.setAllTreeExpand(true);
}
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid>
      <template #toolbar-tools>
        <div class="flex gap-2">
          <Button type="primary" @click="onCreate">
            <Plus class="size-5" />
            新增权限
          </Button>
          <Button @click="expandAll">展开全部</Button>
        </div>
      </template>
      <template #title="{ row }">
        <div class="flex w-full items-center gap-1">
          <div class="size-5 flex-shrink-0">
            <IconifyIcon
              v-if="row.type === 'button'"
              icon="carbon:security"
              class="size-full"
            />
            <IconifyIcon
              v-else-if="row.icon"
              :icon="row.icon || 'carbon:circle-dash'"
              class="size-full"
            />
          </div>
          <span class="flex-auto">{{ row.title || row.name }}</span>
        </div>
      </template>
    </Grid>
  </Page>
</template>
