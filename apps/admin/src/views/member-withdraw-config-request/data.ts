import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { MemberWithdrawConfigRequestApi } from '#/api/core/member-withdraw-config-request';

import { WITHDRAW_CURRENCY_OPTIONS } from '#/constants/withdraw-currency';

export const WITHDRAW_CONFIG_REQUEST_STATUS_OPTIONS = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
] as const;

export function useColumns(
  onActionClick: OnActionClickFn<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>,
): VxeTableGridOptions<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>['columns'] {
  return [
    { field: 'id', title: '申请ID', width: 96 },
    { field: 'memberId', title: '会员ID', width: 96 },
    { field: 'agentUsername', title: '归属代理', minWidth: 120 },
    {
      field: 'memberUsername',
      title: '用户信息',
      minWidth: 180,
      showOverflow: false,
      slots: { default: 'user_info' },
    },
    {
      field: 'applyAddress',
      title: '申请内容',
      minWidth: 320,
      showOverflow: false,
      slots: { default: 'apply_info' },
    },
    {
      field: 'status',
      title: '状态',
      minWidth: 100,
      slots: { default: 'status' },
    },
    {
      field: 'reviewAt',
      title: '审核时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      field: 'createAt',
      title: '申请时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      cellRender: {
        attrs: {
          nameField: 'memberUsername',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'approve',
            text: '通过',
            show: (
              row: MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo,
            ) => row.status === 'pending',
          },
          {
            code: 'reject',
            text: '拒绝',
            show: (
              row: MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo,
            ) => row.status === 'pending',
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 150,
    },
  ];
}

export function useGridFormSchema(
  networkOptions: { label: string; value: string }[],
): VbenFormSchema[] {
  const currencyOptions = WITHDRAW_CURRENCY_OPTIONS.map((o) => ({
    label: o.label,
    value: o.value,
  }));

  return [
    {
      component: 'InputNumber',
      fieldName: 'memberId',
      label: '会员ID',
      componentProps: {
        placeholder: '输入会员ID',
        min: 0,
        step: 1,
        class: 'w-full',
        controls: false,
      },
    },
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '用户/手机号',
      componentProps: {
        placeholder: '用户名或手机号',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'agentUsername',
      label: '归属代理',
      componentProps: {
        placeholder: '代理账号',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'applyNetwork',
      label: '申请网络',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: networkOptions,
        showSearch: true,
        filterOption: (input: string, option: { label?: string }) =>
          (option.label ?? '')
            .toLowerCase()
            .includes(input.trim().toLowerCase()),
      },
    },
    {
      component: 'Select',
      fieldName: 'applyCurrency',
      label: '申请币种',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: currencyOptions,
        showSearch: true,
        filterOption: (input: string, option: { label?: string }) =>
          (option.label ?? '')
            .toLowerCase()
            .includes(input.trim().toLowerCase()),
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [...WITHDRAW_CONFIG_REQUEST_STATUS_OPTIONS],
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'timeRange',
      label: '申请时间',
      componentProps: {
        placeholder: ['开始时间', '结束时间'],
        showTime: true,
        style: { width: '100%' },
      },
    },
  ];
}
