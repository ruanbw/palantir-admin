<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { UserApi } from '#/api/core/user';

import { computed, ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';

import { Button, Checkbox, message, Modal, Tag } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createUserApi,
  deleteUserApi,
  getUserApi,
  getUserListApi,
  updateUserApi,
  updateUserPermissionsApi,
} from '#/api';
import {
  AGENT_PERMISSIONS,
  USER_STATUS,
  USER_STATUS_OPTIONS,
  USER_STATUS_TAG_TYPE,
  USER_TYPE,
  USER_TYPE_OPTIONS,
} from '#/api/core/user';
import { useFileUrl } from '#/composables/file';

import { useColumns } from './data';

interface RowType extends UserApi.PaginatedUser {
  password: string;
}

// 权限配置弹窗相关
const permissionModalVisible = ref(false);
const permissionLoading = ref(false);
const currentUser = ref<null | UserApi.PaginatedUser>(null);
const selectedPermissions = ref<string[]>([]);

/**
 * 查询表单选项
 */
const formOptions: VbenFormProps = {
  // 默认展开
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: 'Please enter username',
        clearable: true,
      },
      defaultValue: '',
      fieldName: 'username',
      label: '用户名',
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: 'Please enter real name',
        clearable: true,
      },
      defaultValue: '',
      fieldName: 'nickName',
      label: '昵称',
    },
    {
      component: 'VbenSelect',
      componentProps: {
        options: USER_TYPE_OPTIONS,
        placeholder: '请选择用户类型',
        allowClear: true,
      },
      fieldName: 'type',
      label: '用户类型',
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
function onActionClick({
  code,
  row,
}: OnActionClickParams<UserApi.PaginatedUser>) {
  switch (code) {
    case 'delete': {
      onDeleteUser(row as RowType);
      break;
    }
    case 'edit': {
      onEditUser(row as RowType);
      break;
    }
    case 'permission': {
      onOpenPermissionModal(row as RowType);
      break;
    }
    default: {
      break;
    }
  }
}

/**
 * 打开权限配置弹窗
 */
async function onOpenPermissionModal(row: RowType) {
  currentUser.value = row;
  // 从接口获取最新的权限信息
  try {
    const userInfo = await getUserApi(row.id);
    selectedPermissions.value = userInfo.permissionCodes || [];
  } catch {
    selectedPermissions.value = row.permissionCodes || [];
  }
  permissionModalVisible.value = true;
}

/**
 * 保存权限配置
 */
async function onSavePermissions() {
  if (!currentUser.value) return;

  permissionLoading.value = true;
  try {
    await updateUserPermissionsApi(currentUser.value.id, {
      permissionCodes: selectedPermissions.value,
    });
    message.success('权限配置成功');
    permissionModalVisible.value = false;
    await GridApi.reload();
  } catch {
    message.error('权限配置失败');
  } finally {
    permissionLoading.value = false;
  }
}

/**
 * 关闭权限配置弹窗
 */
function onClosePermissionModal() {
  permissionModalVisible.value = false;
  currentUser.value = null;
  selectedPermissions.value = [];
}

/**
 * 计算当前用户的显示名称
 */
const currentUserDisplayName = computed(() => {
  if (!currentUser.value) return '';
  return `${currentUser.value.nickName} (${currentUser.value.username || currentUser.value.id})`;
});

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
        const result = await getUserListApi({
          current: page.currentPage,
          size: page.pageSize,
          ...formValues,
        });

        result.records.forEach((item: UserApi.PaginatedUser) => ({
          ...item,
          avatar: item.avatar ? useFileUrl(item.avatar) : '',
        }));

        return result;
      },
    },
  },
};

const [Grid, GridApi] = useVbenVxeGrid<RowType>({
  formOptions,
  gridOptions,
});

/**
 * 创建表单选项
 */
const schema: VbenFormSchema[] = [
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
    },
    // 字段名
    fieldName: 'nickName',
    // 界面显示的label
    label: '昵称',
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
    fieldName: 'username',
    // 界面显示的label
    label: '账号',
    dependencies: {
      disabled: (values) => {
        if (values.id) {
          return true;
        }
        return false;
      },
      rules: (values) => {
        if (values.id) {
          return null;
        }
        return 'required';
      },
      triggerFields: ['id'],
    },
  },
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
    },
    // 字段名
    fieldName: 'password',
    // 界面显示的label
    label: '密码',
    dependencies: {
      rules: (values) => {
        if (values.id) {
          return null;
        }
        return 'required';
      },
      triggerFields: ['id'],
    },
  },
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'VbenSelect',
    // 对应组件的参数
    componentProps: {
      options: USER_STATUS_OPTIONS,
      placeholder: '请选择',
    },
    // 字段名
    fieldName: 'status',
    // 界面显示的label
    label: '状态',
    dependencies: {
      rules: (values) => {
        if (values.id) {
          return 'required';
        }
        return null;
      },
      triggerFields: ['id'],
    },
  },
  {
    component: 'VbenSelect',
    componentProps: {
      options: USER_TYPE_OPTIONS,
      placeholder: '请选择',
    },
    fieldName: 'type',
    label: '用户类型',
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
  {
    // 组件需要在 #/adapter.ts内注册，并加上类型
    component: 'Input',
    // 对应组件的参数
    componentProps: {
      placeholder: '请输入',
    },
    // 字段名
    fieldName: 'mobile',
    // 界面显示的label
    label: '手机号',
  },
];

const [CreateForm, CreateFormApi] = useVbenForm({
  handleSubmit: onCreate,
  layout: 'vertical',
  schema,
});

/**
 * 编辑表单选项
 */
const [UpdateForm, UpdateFormApi] = useVbenForm({
  handleSubmit: onUpdate,
  layout: 'vertical',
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
      label: '用户ID',
      rules: 'required',
    },
    ...schema,
  ],
});

/**
 * 创建抽屉选项
 */
const [CreateDrawer, createdrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    await CreateFormApi.resetForm();
  },
});

/**
 * 编辑抽屉选项
 */
const [UpdateDrawer, updatedrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    const row = updatedrawerApi.getData();
    await UpdateFormApi.resetForm();
    if (!row?.id) {
      return;
    }
    const res = await getUserApi(row.id);
    UpdateFormApi.setValues(res);
  },
});

/**
 * 创建用户
 */
function onCreateUser() {
  createdrawerApi.open();
}

/**
 * 编辑用户
 */
function onEditUser(row: RowType) {
  updatedrawerApi.setData(row);
  updatedrawerApi.open();
}

/**
 * 创建用户
 */
async function onCreate(values: Record<string, any>) {
  await createUserApi(values as UserApi.CreateUserParams);
  createdrawerApi.close();
  await GridApi.reload();
}

/**
 * 更新用户
 */
async function onUpdate(values: Record<string, any>) {
  await updateUserApi(values as UserApi.UpdateUserParams);
  updatedrawerApi.close();
  await GridApi.reload();
}

const [modal] = Modal.useModal();

/**
 * 删除用户
 */
async function onDeleteUser(row: RowType) {
  modal.confirm({
    title: '警告',
    content: `删除后数据不可恢复，确认删除【${row.nickName}】的用户吗？`,
    type: 'warning',
    onOk: async () => {
      await deleteUserApi(row.id!);
      await GridApi.reload();
    },
    onCancel: () => {
      return false;
    },
  });
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button class="mr-2" type="primary" @click="onCreateUser">
          添加用户
        </Button>
      </template>
      <template #status="{ row }">
        <Tag :color="USER_STATUS_TAG_TYPE[row.status] as any">
          {{ USER_STATUS[row.status] }}
        </Tag>
      </template>
      <template #type="{ row }">
        {{ USER_TYPE[row.type] || row.type }}
      </template>
    </Grid>
    <CreateDrawer title="创建用户">
      <CreateForm />
    </CreateDrawer>
    <UpdateDrawer title="编辑用户">
      <UpdateForm />
    </UpdateDrawer>

    <!-- 权限配置弹窗 -->
    <Modal
      v-model:open="permissionModalVisible"
      title="配置权限"
      :confirm-loading="permissionLoading"
      @ok="onSavePermissions"
      @cancel="onClosePermissionModal"
    >
      <div class="mb-4">
        <span class="font-medium">用户：</span>
        <span>{{ currentUserDisplayName }}</span>
      </div>
      <Checkbox.Group v-model:value="selectedPermissions" class="flex flex-col">
        <Checkbox
          v-for="permission in AGENT_PERMISSIONS"
          :key="permission.code"
          :value="permission.code"
          class="mb-2"
        >
          {{ permission.label }}
        </Checkbox>
      </Checkbox.Group>
    </Modal>
  </Page>
</template>
