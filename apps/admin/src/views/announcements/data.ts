import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '公告标题',
      rules: z.string().min(1, '公告标题必填').max(200, '长度不能超过200'),
      componentProps: { placeholder: '请输入公告标题' },
    },
    {
      component: 'Textarea',
      fieldName: 'content',
      label: '公告内容',
      rules: z.string().min(1, '公告内容必填'),
      componentProps: {
        placeholder: '请输入公告内容（支持HTML）',
        class: 'w-full',
        rows: 8,
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      rules: z.number({ required_error: '请选择状态' }),
      componentProps: {
        placeholder: '请选择状态',
        options: [
          { label: '草稿', value: 0 },
          { label: '已发布', value: 1 },
        ],
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'startAt',
      label: '生效时间',
      componentProps: {
        placeholder: '留空表示立即生效',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        class: 'w-full',
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'endAt',
      label: '过期时间',
      componentProps: {
        placeholder: '留空表示永不过期',
        showTime: true,
        format: 'YYYY-MM-DD HH:mm:ss',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        class: 'w-full',
      },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        placeholder: '全部',
        allowClear: true,
        options: [
          { label: '草稿', value: 0 },
          { label: '已发布', value: 1 },
        ],
      },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'title', title: '公告标题', minWidth: 200 },
    {
      field: 'status',
      title: '状态',
      width: 100,
      slots: { default: 'status_tag' },
    },
    {
      field: 'startAt',
      title: '生效时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      field: 'endAt',
      title: '过期时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      field: 'createAt',
      title: '创建时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      align: 'center',
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 180,
      slots: { default: 'announcement_operation' },
    },
  ];
}
