import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'type',
      label: '类型',
      rules: z.string().min(1, '类型不能为空').max(32, '长度不能超过32'),
      componentProps: {
        placeholder: '如 telegram、x、watch',
      },
    },
    {
      component: 'Input',
      fieldName: 'url',
      label: '客服链接',
      rules: z.string().min(1, '链接不能为空').max(512, '长度不能超过512'),
      componentProps: { placeholder: 'https://...' },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'type',
      label: '类型',
      componentProps: {
        placeholder: '模糊匹配',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'url',
      label: '链接',
      componentProps: { placeholder: '模糊匹配', allowClear: true },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'type', title: '类型', minWidth: 120 },
    { field: 'url', title: '客服链接', minWidth: 280 },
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
      slots: { default: 'csl_operation' },
    },
  ];
}
