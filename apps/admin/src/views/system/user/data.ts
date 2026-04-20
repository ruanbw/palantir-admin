import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { UserApi } from '#/api/core/user';

export function useColumns(
  onActionClick: OnActionClickFn<UserApi.PaginatedUser>,
): VxeTableGridOptions<UserApi.PaginatedUser>['columns'] {
  return [
    {
      field: 'avatar',
      title: '头像',
      width: 100,
      cellRender: { name: 'CellImage' },
    },
    { field: 'username', title: '用户名', width: 100 },
    { field: 'nickName', title: '昵称', width: 100 },
    { field: 'mobile', title: '手机号', width: 150 },
    { field: 'type', title: '类型', width: 120, slots: { default: 'type' } },
    {
      field: 'status',
      title: '状态',
      width: 100,
      slots: { default: 'status' },
    },
    { field: 'remark', title: '备注', minWidth: 200 },
    {
      field: 'createAt',
      title: '创建时间',
      formatter: 'formatDateTime',
      width: 200,
    },
    {
      field: 'updateAt',
      title: '更新时间',
      formatter: 'formatDateTime',
      width: 200,
    },
    {
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          'edit', // 默认的编辑按钮
          {
            code: 'permission',
            text: '配置权限',
            show: (row: UserApi.PaginatedUser) => row.type === 'agent',
          },
          'delete', // 默认的删除按钮
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 200,
    },
  ];
}
