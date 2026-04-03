import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { RoleApi } from '#/api/core/role';

export function useColumns(
  onActionClick: OnActionClickFn<RoleApi.Role>,
): VxeTableGridOptions<RoleApi.Role>['columns'] {
  return [
    { field: 'roleName', title: '角色名称' },
    { field: 'roleCode', title: '角色编码' },
    { field: 'description', title: '描述' },
    {
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          'edit', // 默认的编辑按钮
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
