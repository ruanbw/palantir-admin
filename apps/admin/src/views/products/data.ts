import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';
import { uploadFile } from '#/api';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'productName',
      label: '商品名',
      rules: z.string().min(1, '商品名必填').max(128, '长度不能超过128'),
      componentProps: { placeholder: '请输入商品名' },
    },
    {
      component: 'InputNumber',
      fieldName: 'price',
      label: '价格',
      rules: 'required',
      componentProps: {
        placeholder: '请输入价格',
        min: 0,
        step: 0.01,
        class: 'w-full',
      },
    },
    {
      component: 'Upload',
      fieldName: 'previewImage',
      label: '预览图',
      rules: 'required',
      componentProps: {
        listType: 'picture-card',
        accept: 'image/*',
        maxCount: 1,
        showUploadList: true,
        customRequest: uploadFile,
      },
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
      fieldName: 'productName',
      label: '商品名（模糊）',
      componentProps: { placeholder: '请输入商品名关键字' },
    },
    {
      component: 'Input',
      fieldName: 'remark',
      label: '备注（模糊）',
      componentProps: { placeholder: '请输入备注关键字' },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'productName', title: '商品名', minWidth: 160 },
    { field: 'price', title: '价格', minWidth: 120 },
    {
      field: 'previewImage',
      title: '预览图',
      minWidth: 180,
      slots: { default: 'product_preview_image' },
    },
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
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 220,
      slots: { default: 'product_operation' },
    },
  ];
}
