import type { VbenFormSchema } from '#/adapter/form';
import type {
  OnActionClickFn,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberWithdrawalApi } from '#/api/core/member-withdrawal';

export const WITHDRAW_TYPE_OPTIONS = [
  { label: '用户提现', value: '用户提现' },
  { label: '后台加款', value: '后台加款' },
] as const;

export const WITHDRAW_STATUS_OPTIONS = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
] as const;

export function useColumns(
  onActionClick: OnActionClickFn<MemberWithdrawalApi.MemberWithdrawalPageVo>,
): VxeTableGridOptions<MemberWithdrawalApi.MemberWithdrawalPageVo>['columns'] {
  return [
    { field: 'id', title: 'ID', width: 96 },
    { field: 'agentUsername', title: '归属代理', minWidth: 120 },
    {
      field: 'memberUsername',
      title: '用户信息',
      minWidth: 200,
      showOverflow: false,
      slots: { default: 'user_info' },
    },
    {
      field: 'withdrawAddress',
      title: '提现信息',
      minWidth: 280,
      showOverflow: false,
      slots: { default: 'withdraw_info' },
    },
    {
      field: 'withdrawType',
      title: '提现类型',
      minWidth: 120,
      slots: { default: 'withdraw_type' },
    },
    {
      field: 'withdrawAt',
      title: '提现时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      field: 'status',
      title: '状态',
      minWidth: 100,
      slots: { default: 'withdraw_status' },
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
            text: '审核通过',
            show: (row: MemberWithdrawalApi.MemberWithdrawalPageVo) =>
              row.status === 'pending',
          },
          {
            code: 'reject',
            text: '拒绝',
            show: (row: MemberWithdrawalApi.MemberWithdrawalPageVo) =>
              row.status === 'pending',
          },
          { code: 'detail', text: '详情' },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 170,
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'InputNumber',
      fieldName: 'id',
      label: 'ID',
      componentProps: {
        placeholder: '输入ID查询',
        min: 0,
        step: 1,
        class: 'w-full',
        controls: false,
      },
    },
    {
      component: 'Input',
      fieldName: 'memberUsername',
      label: '用户名称',
      componentProps: {
        placeholder: '输入用户名称查询',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'mobile',
      label: '电话号',
      componentProps: {
        placeholder: '输入电话号查询',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'walletAddress',
      label: '钱包地址',
      componentProps: {
        placeholder: '输入钱包地址查询',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [...WITHDRAW_STATUS_OPTIONS],
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'timeRange',
      label: '提现时间',
      componentProps: {
        placeholder: ['开始时间', '结束时间'],
        showTime: true,
        style: { width: '100%' },
      },
    },
  ];
}
