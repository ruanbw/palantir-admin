import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'network',
      label: 'Network',
      rules: z.string().min(1, 'network不能为空').max(64, '长度不能超过64'),
      componentProps: {
        placeholder: '如 BSC、TRON、ETH',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'address',
      label: 'Address',
      rules: z.string().min(1, 'address不能为空').max(512, '长度不能超过512'),
      componentProps: {
        placeholder: '请输入地址',
        allowClear: true,
      },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'network',
      label: 'Network',
      componentProps: {
        placeholder: '模糊匹配',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'address',
      label: 'Address',
      componentProps: {
        placeholder: '模糊匹配',
        allowClear: true,
      },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'network', title: 'Network', minWidth: 140 },
    { field: 'address', title: 'Address', minWidth: 320 },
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
      slots: { default: 'network_address_operation' },
    },
  ];
}

