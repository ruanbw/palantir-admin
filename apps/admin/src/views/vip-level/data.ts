import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'levelLabel',
      label: 'VIP等级标签',
      rules: z.string().min(1, 'VIP等级标签必填').max(64, '长度不能超过64'),
      componentProps: { placeholder: '如 V1' },
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
      componentProps: {
        class: 'w-full',
        placeholder: '请输入备注',
        maxlength: 255,
        showCount: true,
        rows: 3,
      },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'levelLabel',
      label: 'VIP等级标签',
      componentProps: { placeholder: '请输入VIP等级标签' },
    },
    {
      component: 'Input',
      fieldName: 'remark',
      label: '备注',
      componentProps: { placeholder: '请输入备注' },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'levelLabel', title: 'VIP等级标签', minWidth: 160 },
    { field: 'remark', title: '备注', minWidth: 180 },
    {
      field: 'createAt',
      title: '创建时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      field: 'updateAt',
      title: '更新时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      align: 'center',
      field: 'operation',
      fixed: 'right',
      title: '操作',
      width: 200,
      slots: { default: 'vip_level_operation' },
    },
  ];
}

