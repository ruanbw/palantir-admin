import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { MemberRechargeAddressChangeRequestApi } from '#/api/core/member-recharge-address-change-request';

export function useColumns(): VxeTableGridOptions<MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo>['columns'] {
  return [
    { field: 'id', title: '申请ID', width: 96 },
    { field: 'memberId', title: '会员ID', width: 96 },
    {
      field: 'agentUsername',
      title: '归属代理',
      minWidth: 120,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'memberUsername',
      title: '用户',
      minWidth: 120,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'contact',
      title: '手机号',
      minWidth: 140,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    { field: 'applyNetwork', title: '申请网络', minWidth: 120 },
    {
      field: 'adminNetwork',
      title: '后台网络',
      minWidth: 100,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'adminAddress',
      title: '后台地址',
      minWidth: 180,
      showOverflow: 'ellipsis',
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'createAt',
      title: '申请时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      align: 'center',
      field: 'operation',
      fixed: 'right',
      title: '操作',
      width: 120,
      slots: { default: 'recharge_address_change_operation' },
    },
  ];
}

export function useGridFormSchema(
  networkOptions: { label: string; value: string }[],
): VbenFormSchema[] {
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
