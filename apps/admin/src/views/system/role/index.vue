<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { RoleApi } from '#/api/core/role';

import { ref } from 'vue';

import { AccessControl } from '@vben/access';
import { Page, useVbenDrawer } from '@vben/common-ui';

import { Button, Modal, Tree } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createRoleApi,
  deleteRoleApi,
  getRoleApi,
  getRoleListApi,
  updateRoleApi,
} from '#/api';
import { getPermissionTreeApi } from '#/api/core/permission';

import { useColumns } from './data';

interface RowType extends RoleApi.Role {}

const formOptions: VbenFormProps = {
  // 默认展开
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: 'Please enter role name',
        clearable: true,
      },
      defaultValue: '',
      fieldName: 'roleName',
      label: '角色名称',
    },
  ],
  // 控制表单是否显示折叠按钮
  showCollapseButton: true,
  submitButtonOptions: {
    content: '查询',
  },
  // 是否在字段值改变时提交表单
  submitOnChange: false,
  // 按下回车时是否提交表单
  submitOnEnter: false,
};

/**
 * 表格操作点击
 */
function onActionClick({ code, row }: OnActionClickParams<RoleApi.Role>) {
  switch (code) {
    case 'delete': {
      handleDelete(row as RowType);
      break;
    }
    case 'edit': {
      handleEdit(row as RowType);
      break;
    }
    default: {
      break;
    }
  }
}

/**
 * 表格选项
 */
const gridOptions: DeepPartial<VxeTableGridOptions<RowType>> = {
  checkboxConfig: {
    highlight: true,
    labelField: 'id',
  },
  columns: useColumns(onActionClick),
  keepSource: true,
  pagerConfig: {},
  toolbarConfig: {
    custom: true,
    export: false,
    refresh: true,
    zoom: true,
  },
  proxyConfig: {
    response: {
      result: 'records',
    },
    ajax: {
      query: async ({ page }: any, formValues: any) => {
        return await getRoleListApi({
          current: page.currentPage,
          size: page.pageSize,
          ...formValues,
        });
      },
    },
  },
};

const [Grid, GridApi] = useVbenVxeGrid<RowType>({ formOptions, gridOptions });

const schema: VbenFormSchema[] = [
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
    },
    // 字段名
    fieldName: 'roleName',
    // 界面显示的label
    label: '角色名称',
    rules: 'required',
  },
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
    },
    // 字段名
    fieldName: 'roleCode',
    // 界面显示的label
    label: '角色编码',
    rules: 'required',
  },
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
      type: 'textarea',
    },
    // 字段名
    fieldName: 'description',
    // 界面显示的label
    label: '描述',
  },
];

const [CreateForm, CreateFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  handleSubmit: onCreate,
  layout: 'vertical',
  scrollToFirstError: true,
  schema,
  wrapperClass: 'grid-cols-1',
});
const createCheckedPermissionIds = ref<number[]>([]);
const createPermissionTree = ref<any[]>([]);
const [UpdateForm, UpdateFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  handleSubmit: onUpdate,
  layout: 'vertical',
  scrollToFirstError: true,
  schema: [
    {
      // 组件需要在 #/adapter.ts内注册，并加上类型
      component: 'Input',
      // 对应组件的参数
      componentProps: {
        placeholder: '请输入',
        disabled: true,
      },
      // 字段名
      fieldName: 'id',
      // 界面显示的label
      label: '角色ID',
      rules: 'required',
    },
    ...schema,
  ],
  wrapperClass: 'grid-cols-1',
});
const updateCheckedPermissionIds = ref<number[]>([]);
const updatePermissionTree = ref<any[]>([]);

const [CreateDrawer, createdrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    await CreateFormApi.resetForm();
    createCheckedPermissionIds.value = [];
    createPermissionTree.value = (await getPermissionTreeApi()) as any[];
  },
});
const [UpdateDrawer, updatedrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    const row = updatedrawerApi.getData();
    await UpdateFormApi.resetForm();
    if (!row?.id) {
      return;
    }
    const res = await getRoleApi(row.id);
    UpdateFormApi.setValues(res);
    updateCheckedPermissionIds.value = (res?.permissionIds || []) as number[];
    updatePermissionTree.value = (await getPermissionTreeApi()) as any[];
  },
});

function handleEdit(row: RowType) {
  updatedrawerApi.setData(row);
  updatedrawerApi.open();
}
async function onCreate(values: Record<string, any>) {
  const permissionIds = createCheckedPermissionIds.value;
  await createRoleApi({ ...(values as RowType), permissionIds });
  createdrawerApi.close();
  await GridApi.reload();
}
async function onUpdate(values: Record<string, any>) {
  const permissionIds = updateCheckedPermissionIds.value;
  await updateRoleApi({ ...(values as RowType), permissionIds });
  updatedrawerApi.close();
  await GridApi.reload();
}

const [modal] = Modal.useModal();

async function handleDelete(row: RowType) {
  modal.confirm({
    title: '警告',
    content: `删除后数据不可恢复，确认删除【${row.roleName}】的角色吗？`,
    type: 'warning',
    onOk: async () => {
      await deleteRoleApi(row.id!);
      await GridApi.reload();
    },
    onCancel() {
      return false;
    },
    class: 'test',
  });
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <AccessControl :codes="['admin']">
          <Button class="mr-2" type="primary" @click="createdrawerApi.open">
            添加角色
          </Button>
        </AccessControl>
      </template>
    </Grid>
    <CreateDrawer title="创建角色">
      <CreateForm />
      <Tree
        v-model:checked-keys="createCheckedPermissionIds"
        :tree-data="createPermissionTree"
        checkable
        :field-names="{ children: 'children', key: 'id', title: 'title' }"
        :check-strictly="false"
      />
    </CreateDrawer>
    <UpdateDrawer title="编辑角色">
      <UpdateForm />
      <Tree
        v-model:checked-keys="updateCheckedPermissionIds"
        :tree-data="updatePermissionTree"
        checkable
        :field-names="{ children: 'children', key: 'id', title: 'title' }"
        :check-strictly="false"
      />
    </UpdateDrawer>
  </Page>
</template>
