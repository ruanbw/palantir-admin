<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import type { VbenFormSchema } from '#/adapter/form';
import type { PermissionApi } from '#/api';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { getPopupContainer } from '@vben/utils';

import { useVbenForm, z } from '#/adapter/form';
import {
  createPermissionApi,
  getPermissionTreeApi,
  updatePermissionApi,
} from '#/api';

import { getPermissionTypeOptions } from '../data';
import { normalizePermissionPayload } from '../deps';

const emit = defineEmits<{
  success: [];
}>();

const formData = ref<PermissionApi.Permission>();

const schema: VbenFormSchema[] = [
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      options: getPermissionTypeOptions(),
      optionType: 'button',
    },
    defaultValue: 'menu',
    fieldName: 'type',
    formItemClass: 'col-span-2 md:col-span-2',
    label: '类型',
  },
  {
    component: 'Input',
    fieldName: 'name',
    label: '菜单名称',
    rules: z
      .string()
      .min(2, '菜单名称至少2个字符')
      .max(30, '菜单名称最多30个字符'),
  },
  {
    component: 'ApiTreeSelect',
    componentProps: {
      api: getPermissionTreeApi,
      class: 'w-full',
      filterTreeNode(input: string, node: Recordable<any>) {
        if (!input || input.length === 0) {
          return true;
        }
        const title: string = node.title ?? node.name ?? '';
        if (!title) return false;
        return title.includes(input);
      },
      getPopupContainer,
      labelField: 'title',
      showSearch: true,
      treeDefaultExpandAll: true,
      valueField: 'id',
      checkStrictly: true,
      childrenField: 'children',
    },
    fieldName: 'parentId',
    label: '上级菜单',
  },
  {
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    fieldName: 'title',
    label: '标题',
    rules: 'required',
  },
  {
    component: 'Input',
    dependencies: {
      rules: (values) => {
        if (values.type === 'embedded' || values.type === 'menu') {
          return z
            .string()
            .min(2, '路径至少2个字符')
            .max(100, '路径最多100个字符')
            .refine((value: string) => {
              return value.startsWith('/');
            }, '路径必须以 / 开头');
        }
        return z
          .string()
          .min(2, '路径至少2个字符')
          .max(100, '路径最多100个字符')
          .refine((value: string) => {
            return value.startsWith('/');
          }, '路径必须以 / 开头')
          .optional();
      },
      show: (values) => {
        return ['catalog', 'embedded', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'path',
    label: '路由地址',
  },
  {
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    dependencies: {
      show: (values) => {
        return ['embedded', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'activePath',
    help: '激活菜单路径，用于高亮显示当前菜单',
    label: '激活路径',
    rules: z
      .string()
      .min(2, '路径至少2个字符')
      .max(100, '路径最多100个字符')
      .refine((value: string) => {
        return value.startsWith('/');
      }, '路径必须以 / 开头')
      .optional(),
  },
  {
    component: 'IconPicker',
    componentProps: {
      autoFetchApi: false,
      prefix: 'carbon',
    },
    dependencies: {
      show: (values) => {
        return ['catalog', 'embedded', 'link', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'icon',
    label: '图标',
  },
  {
    component: 'IconPicker',
    componentProps: {
      autoFetchApi: false,
      prefix: 'carbon',
    },
    dependencies: {
      show: (values) => {
        return ['catalog', 'embedded', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'activeIcon',
    label: '激活图标',
  },
  {
    component: 'Input',
    dependencies: {
      rules: (values) => {
        if (values.type === 'menu') {
          return z.string().min(1, '组件路径不能为空');
        }
        return null;
      },
      show: (values) => {
        return values.type === 'menu';
      },
      triggerFields: ['type'],
    },
    fieldName: 'component',
    label: '组件路径',
  },
  {
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    dependencies: {
      rules: (values) => {
        if (values.type === 'embedded' || values.type === 'link') {
          return z
            .string()
            .url('请输入有效的URL地址')
            .min(1, '链接地址不能为空');
        }
        return z.string().url('请输入有效的URL地址').optional();
      },
      show: (values) => {
        return ['embedded', 'link'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'linkSrc',
    label: '链接地址',
  },
  {
    component: 'Input',
    componentProps: { placeholder: '请输入' },
    dependencies: {
      rules: (values) => {
        return values.type === 'button' ? 'required' : null;
      },
      show: (values) => {
        return ['button', 'catalog', 'embedded', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'code',
    label: '权限标识',
  },
  {
    component: 'InputNumber',
    componentProps: { placeholder: '请输入' },
    defaultValue: 0,
    fieldName: 'order',
    label: '排序',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      options: [
        { label: '文字', value: 'normal' },
        { label: '点', value: 'dot' },
      ],
    },
    dependencies: {
      show: (values) => {
        return values.type !== 'button';
      },
      triggerFields: ['type'],
    },
    fieldName: 'badgeType',
    label: '徽标类型',
  },
  {
    component: 'Input',
    componentProps: (values) => {
      return {
        allowClear: true,
        class: 'w-full',
        disabled: values.badgeType !== 'normal',
      };
    },
    dependencies: {
      show: (values) => {
        return values.type !== 'button';
      },
      triggerFields: ['type', 'badgeType'],
    },
    fieldName: 'badge',
    label: '徽章内容',
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      options: [
        { label: 'default', value: 'default' },
        { label: 'destructive', value: 'destructive' },
        { label: 'primary', value: 'primary' },
        { label: 'success', value: 'success' },
        { label: 'warning', value: 'warning' },
      ],
    },
    dependencies: {
      show: (values) => {
        return values.type !== 'button';
      },
      triggerFields: ['type'],
    },
    fieldName: 'badgeVariants',
    label: '徽标样式',
  },
  {
    component: 'Divider',
    dependencies: {
      show: (values) => {
        return !['button', 'link'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'divider1',
    formItemClass: 'col-span-2 md:col-span-2 pb-0',
    hideLabel: true,
    renderComponentContent() {
      return {
        default: () => '其它设置',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return ['menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'keepAlive',
    renderComponentContent() {
      return {
        default: () => '开启缓存',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return ['embedded', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'affixTab',
    renderComponentContent() {
      return {
        default: () => '固定在标签',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return !['button'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'hideInMenu',
    renderComponentContent() {
      return {
        default: () => '隐藏菜单',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return ['catalog', 'menu'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'hideChildrenInMenu',
    renderComponentContent() {
      return {
        default: () => '隐藏子菜单',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return !['button', 'link'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'hideInBreadcrumb',
    renderComponentContent() {
      return {
        default: () => '在面包屑中隐藏',
      };
    },
  },
  {
    component: 'Checkbox',
    dependencies: {
      show: (values) => {
        return !['button', 'link'].includes(values.type);
      },
      triggerFields: ['type'],
    },
    fieldName: 'hideInTab',
    renderComponentContent() {
      return {
        default: () => '在标签栏中隐藏',
      };
    },
  },
];

const [Form, formApi] = useVbenForm({
  commonConfig: {
    colon: true,
    formItemClass: 'col-span-2 md:col-span-1',
  },
  layout: 'vertical',
  handleValuesChange: (
    values: Record<string, any>,
    changedFields: string[],
  ) => {
    // 当类型字段变化时，如果是 link 或 embedded，自动设置 component 为 IFrameView
    if (
      changedFields.includes('type') &&
      (values.type === 'link' || values.type === 'embedded')
    ) {
      formApi.setValues({ component: 'IFrameView' });
    }
  },
  schema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});

const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm: onSubmit,
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<PermissionApi.Permission>();
      if (data) {
        // 处理 linkSrc 字段转换
        if (data.type === 'link') {
          (data as any).linkSrc = data.link;
        } else if (data.type === 'embedded') {
          (data as any).linkSrc = data.iframeSrc;
        }
        formData.value = data;
        // 如果类型是 link 或 embedded，自动设置 component 为 IFrameView
        const formValues: any = {
          ...data,
          parentId: data.parentId && data.parentId !== 0 ? data.parentId : null,
        };
        if (data.type === 'link' || data.type === 'embedded') {
          formValues.component = 'IFrameView';
        }
        formApi.setValues(formValues);
      } else {
        formApi.resetForm();
      }
    }
  },
});

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    drawerApi.lock();
    try {
      const data = await formApi.getValues<
        PermissionApi.Permission & { linkSrc?: string }
      >();
      // 处理 linkSrc 字段转换
      if (data.type === 'link') {
        data.link = (data as any).linkSrc;
        delete (data as any).linkSrc;
        // 自动设置 component 为 IFrameView
        data.component = 'IFrameView';
      } else if (data.type === 'embedded') {
        data.iframeSrc = (data as any).linkSrc;
        delete (data as any).linkSrc;
        // 自动设置 component 为 IFrameView
        data.component = 'IFrameView';
      }
      const isUpdate = !!formData.value?.id;
      // 编辑时需要传递 id
      if (isUpdate && formData.value?.id) {
        (data as any).id = formData.value.id;
      }
      const payload = normalizePermissionPayload(data, isUpdate);
      await (isUpdate
        ? updatePermissionApi(payload)
        : createPermissionApi(payload));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  }
}

const getDrawerTitle = computed(() =>
  formData.value?.id ? '编辑权限' : '创建权限',
);
</script>

<template>
  <Drawer class="w-full max-w-[800px]" :title="getDrawerTitle">
    <Form class="mx-4" />
  </Drawer>
</template>
