import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { MemberApi } from '#/api/core/member';

import { formatDateTime } from '@vben/utils';

export type PermissionChecker = (codes: string[]) => boolean;

export function useColumns(
  onActionClick: OnActionClickFn<MemberApi.MemberPageVo>,
  hasPermission: PermissionChecker,
): VxeTableGridOptions<MemberApi.MemberPageVo>['columns'] {
  return [
    {
      align: 'left',
      field: 'baseInfo',
      width: 160,
      showOverflow: false,
      slots: { default: 'base_info' },
      title: '用户基础信息',
    },
    {
      align: 'left',
      field: 'amountInfo',
      width: 160,
      showOverflow: false,
      slots: { default: 'amount_info' },
      title: '钱包余额',
    },
    {
      align: 'left',
      field: 'rechargeWithdrawalInfo',
      width: 160,
      showOverflow: false,
      slots: { default: 'recharge_withdrawal_info' },
      title: '充值提现',
    },
    {
      align: 'left',
      field: 'taskInfo',
      width: 120,
      showOverflow: false,
      slots: { default: 'task_info' },
      title: '任务情况',
    },
    {
      align: 'left',
      field: 'chainInfo',
      width: 180,
      showOverflow: false,
      slots: { default: 'chain_info' },
      title: '连单信息',
    },
    {
      align: 'left',
      field: 'timeIpInfo',
      width: 200,
      showOverflow: false,
      slots: { default: 'time_ip_info' },
      title: '创建/登录时间IP',
    },
    {
      align: 'left',
      field: 'checkInAt',
      formatter: ({ cellValue }) =>
        cellValue ? formatDateTime(cellValue) : '-',
      width: 172,
      showOverflow: true,
      title: '签到时间',
    },
    {
      cellRender: {
        attrs: {
          nameField: 'username',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'edit',
            text: '个人资料',
          },
          {
            code: 'setChain',
            text: '连单设置',
          },
          {
            code: 'setRechargeAddress',
            text: '充值地址',
          },
          {
            code: 'toggleLoginAllowed',
            text: (row: MemberApi.MemberPageVo) =>
              row.status === 'normal' ? '禁止登录' : '允许登录',
            show: hasPermission(['member:login:toggle']),
          },
          {
            code: 'toggleWithdrawForbidden',
            text: (row: MemberApi.MemberPageVo) =>
              row.withdrawForbidden ? '允许提现' : '禁止提现',
            show: hasPermission(['member:withdraw:toggle']),
          },
          {
            code: 'giftBalance',
            text: '赠送余额',
            show: hasPermission(['member:balance:gift']),
          },
          {
            code: 'balanceAdjust',
            text: '加扣款',
            show: hasPermission(['member:balance:adjust']),
          },
          {
            code: 'checkIn',
            text: '日常签到',
          },
          {
            code: 'resetTask',
            text: '重置任务',
          },
          {
            code: 'forbidTask',
            text: (row: MemberApi.MemberPageVo) =>
              row.taskForbidden ? '允许任务' : '禁止任务',
            show: hasPermission(['member:task:toggle']),
          },
          {
            code: 'accountChange',
            text: '用户账变',
          },
          {
            code: 'detail',
            text: '会员详情',
          },
          {
            code: 'relations',
            text: '上下级',
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      minWidth: 200,
    },
  ];
}
