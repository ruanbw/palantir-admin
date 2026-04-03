import type { VbenFormSchema } from '#/adapter/form';
import type {
  OnActionClickFn,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { OperationLogApi } from '#/api/core/operation-log';

const OPERATION_LOG_STATUS_OPTIONS = [
  { color: 'error', label: '失败', value: 0 },
  { color: 'success', label: '成功', value: 1 },
] as const;

export function useColumns(
  onActionClick: OnActionClickFn<OperationLogApi.OperationLogPageVo>,
): VxeTableGridOptions<OperationLogApi.OperationLogPageVo>['columns'] {
  return [
    { field: 'username', title: '用户名', width: 120 },
    { field: 'module', title: '操作模块', width: 120 },
    { field: 'type', title: '操作类型', width: 100 },
    { field: 'description', title: '描述', minWidth: 180 },
    { field: 'requestUri', title: '请求路径', minWidth: 200 },
    { field: 'method', title: '请求方式', width: 100 },
    { field: 'duration', title: '执行时长(ms)', width: 120 },
    { field: 'ip', title: '客户端IP', width: 140 },
    {
      field: 'status',
      title: '状态',
      width: 90,
      cellRender: {
        name: 'CellTag',
        options: [...OPERATION_LOG_STATUS_OPTIONS],
      },
    },
    { field: 'errorMsg', title: '错误信息', minWidth: 180 },
    {
      field: 'createTime',
      title: '创建时间',
      formatter: 'formatDateTime',
      width: 180,
    },
    {
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [{ code: 'detail', text: '查看详情' }],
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
      component: 'Input',
      fieldName: 'username',
      label: '用户名',
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'module',
      label: '操作模块',
      componentProps: {
        placeholder: '请输入操作模块',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'type',
      label: '操作类型',
      componentProps: {
        placeholder: '请输入操作类型',
        allowClear: true,
      },
    },
    {
      component: 'Select',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        placeholder: '请选择状态',
        allowClear: true,
        options: [
          { label: '失败', value: 0 },
          { label: '成功', value: 1 },
        ],
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'timeRange',
      label: '时间范围',
      componentProps: {
        placeholder: ['开始时间', '结束时间'],
        showTime: true,
        style: { width: '100%' },
      },
    },
  ];
}
