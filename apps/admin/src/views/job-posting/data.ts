import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '岗位名称',
      rules: z.string().min(1, '岗位名称必填').max(128, '长度不能超过128'),
      componentProps: { placeholder: '请输入岗位名称' },
    },
    {
      component: 'Input',
      fieldName: 'salary',
      label: '薪资范围',
      componentProps: { placeholder: '选填，如：$69,600-$120,000', maxlength: 64 },
    },
    {
      component: 'RechargeNoteEditor',
      fieldName: 'content',
      label: '岗位内容',
      componentProps: {
        emptyHint: '请输入岗位内容',
      },
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '岗位名称（模糊）',
      componentProps: { placeholder: '关键字', allowClear: true },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'title', title: '岗位名称', minWidth: 200 },
    {
      field: 'salary',
      title: '薪资范围',
      minWidth: 160,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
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
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 200,
      slots: { default: 'job_posting_operation' },
    },
  ];
}
