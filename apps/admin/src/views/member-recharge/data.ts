import type { VbenFormSchema } from '#/adapter/form';
import type {
  OnActionClickFn,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberRechargeApi } from '#/api/core/member-recharge';

/** 与后台常见类型一致，可按数据字典再扩展 */
export const RECHARGE_TYPE_OPTIONS = [
  { label: '后面导引', value: '后面导引' },
  { label: '后台充值', value: '后台充值' },
] as const;

export function useColumns(
  onActionClick: OnActionClickFn<MemberRechargeApi.MemberRechargePageVo>,
): VxeTableGridOptions<MemberRechargeApi.MemberRechargePageVo>['columns'] {
  return [
    { field: 'memberId', title: 'ID', width: 96 },
    { field: 'agentUsername', title: '归属代理', minWidth: 120 },
    { field: 'memberUsername', title: '用户', minWidth: 140 },
    {
      field: 'contact',
      title: '手机号',
      minWidth: 160,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'amount',
      title: '充值金额',
      minWidth: 120,
      slots: { default: 'recharge_amount' },
    },
    {
      field: 'rechargeType',
      title: '充值类型',
      minWidth: 120,
      slots: { default: 'recharge_type' },
    },
    {
      field: 'rechargeAt',
      title: '充值时间',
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
        options: [{ code: 'detail', text: '详情' }],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 100,
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'InputNumber',
      fieldName: 'memberId',
      label: '会员ID',
      componentProps: {
        placeholder: '用户ID',
        min: 0,
        step: 1,
        class: 'w-full',
        controls: false,
      },
    },
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '用户/联系方式',
      componentProps: {
        placeholder: '用户名或手机号/邮箱',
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
      fieldName: 'rechargeType',
      label: '充值类型',
      componentProps: {
        placeholder: '请选择',
        allowClear: true,
        options: [...RECHARGE_TYPE_OPTIONS],
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'timeRange',
      label: '充值时间',
      componentProps: {
        placeholder: ['开始时间', '结束时间'],
        showTime: true,
        style: { width: '100%' },
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'minAmount',
      label: '最小金额',
      componentProps: {
        placeholder: '可选',
        min: 0,
        step: 0.01,
        class: 'w-full',
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'maxAmount',
      label: '最大金额',
      componentProps: {
        placeholder: '可选',
        min: 0,
        step: 0.01,
        class: 'w-full',
      },
    },
  ];
}
