import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { z } from '#/adapter/form';

import type { JobPostingApi } from '#/api/core/job-posting';

export const EMPLOYMENT_TYPE_OPTIONS: {
  label: string;
  value: JobPostingApi.EmploymentType;
}[] = [
  { label: '全职', value: 'FULL_TIME' },
  { label: '兼职', value: 'PART_TIME' },
  { label: '实习', value: 'INTERN' },
  { label: '合同/项目制', value: 'CONTRACT' },
  { label: '其他', value: 'OTHER' },
];

export const JOB_POSTING_STATUS_OPTIONS: {
  label: string;
  value: JobPostingApi.JobPostingStatus;
}[] = [
  { label: '草稿', value: 'DRAFT' },
  { label: '已发布', value: 'PUBLISHED' },
  { label: '已关闭', value: 'CLOSED' },
];

const STATUS_LABEL: Record<JobPostingApi.JobPostingStatus, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  CLOSED: '已关闭',
};

const EMPLOYMENT_LABEL: Record<JobPostingApi.EmploymentType, string> = {
  FULL_TIME: '全职',
  PART_TIME: '兼职',
  INTERN: '实习',
  CONTRACT: '合同/项目制',
  OTHER: '其他',
};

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
      fieldName: 'department',
      label: '部门',
      componentProps: { placeholder: '选填，如：研发中心', maxlength: 64 },
    },
    {
      component: 'Input',
      fieldName: 'location',
      label: '工作地点',
      componentProps: { placeholder: '选填，如：上海', maxlength: 128 },
    },
    {
      component: 'Select',
      fieldName: 'employmentType',
      label: '用工形式',
      rules: 'required',
      componentProps: {
        placeholder: '请选择',
        options: EMPLOYMENT_TYPE_OPTIONS,
      },
    },
    {
      component: 'Input',
      fieldName: 'salaryRange',
      label: '薪资范围',
      componentProps: { placeholder: '选填，如：25k-40k·14薪', maxlength: 64 },
    },
    {
      component: 'InputNumber',
      fieldName: 'headcount',
      label: '招聘人数',
      rules: z.coerce.number().min(1, '至少为1'),
      defaultValue: 1,
      componentProps: {
        placeholder: '招聘人数',
        min: 1,
        step: 1,
        class: 'w-full',
      },
    },
    {
      component: 'Textarea',
      fieldName: 'description',
      label: '岗位职责与要求',
      rules: z.string().min(1, '请填写岗位职责与要求'),
      componentProps: {
        class: 'w-full',
        placeholder: '支持多段文字',
        rows: 8,
        showCount: true,
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'sortOrder',
      label: '排序',
      defaultValue: 0,
      componentProps: {
        placeholder: '越小越靠前',
        class: 'w-full',
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '发布状态',
      rules: 'required',
      defaultValue: 'DRAFT',
      componentProps: {
        placeholder: '请选择',
        options: JOB_POSTING_STATUS_OPTIONS,
      },
    },
    {
      component: 'Input',
      fieldName: 'contactEmail',
      label: '投递邮箱',
      componentProps: {
        placeholder: '选填，官网展示投递邮箱',
        maxlength: 128,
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
    {
      component: 'Select',
      fieldName: 'status',
      label: '发布状态',
      componentProps: {
        placeholder: '全部',
        allowClear: true,
        options: JOB_POSTING_STATUS_OPTIONS,
      },
    },
    {
      component: 'Input',
      fieldName: 'department',
      label: '部门（模糊）',
      componentProps: { placeholder: '关键字', allowClear: true },
    },
  ];
}

export function useColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'title', title: '岗位名称', minWidth: 160 },
    {
      field: 'department',
      title: '部门',
      minWidth: 100,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'location',
      title: '地点',
      minWidth: 100,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'employmentType',
      title: '用工形式',
      minWidth: 110,
      formatter: ({ cellValue }) =>
        cellValue && EMPLOYMENT_LABEL[cellValue as JobPostingApi.EmploymentType]
          ? EMPLOYMENT_LABEL[cellValue as JobPostingApi.EmploymentType]
          : '-',
    },
    {
      field: 'salaryRange',
      title: '薪资',
      minWidth: 120,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    { field: 'headcount', title: '人数', width: 72 },
    { field: 'sortOrder', title: '排序', width: 72 },
    {
      field: 'status',
      title: '状态',
      width: 96,
      formatter: ({ cellValue }) =>
        cellValue && STATUS_LABEL[cellValue as JobPostingApi.JobPostingStatus]
          ? STATUS_LABEL[cellValue as JobPostingApi.JobPostingStatus]
          : '-',
    },
    {
      field: 'contactEmail',
      title: '投递邮箱',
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
