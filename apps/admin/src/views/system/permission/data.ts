import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { PermissionApi } from '#/api/core/permission';

export function getPermissionTypeOptions() {
  return [
    { color: 'processing', label: '目录', value: 'catalog' },
    { color: 'default', label: '菜单', value: 'menu' },
    { color: 'error', label: '按钮', value: 'button' },
    { color: 'success', label: '内联', value: 'embedded' },
    { color: 'warning', label: '外链', value: 'link' },
  ];
}

export function useColumns(
  onActionClick: OnActionClickFn<PermissionApi.Permission>,
): VxeTableGridOptions<PermissionApi.Permission>['columns'] {
  return [
    {
      align: 'left',
      field: 'title',
      fixed: 'left',
      slots: { default: 'title' },
      title: '标题',
      treeNode: true,
      width: 250,
    },
    {
      align: 'center',
      cellRender: { name: 'CellTag', options: getPermissionTypeOptions() },
      field: 'type',
      title: '类型',
      width: 100,
    },
    {
      align: 'center',
      field: 'order',
      title: '排序',
      width: 100,
    },
    {
      field: 'code',
      title: '权限编码',
      width: 200,
    },
    {
      align: 'left',
      field: 'path',
      title: '路由路径',
      width: 200,
    },
    {
      align: 'left',
      field: 'component',
      formatter: ({ row }) => {
        if (row.type === 'catalog' || row.type === 'menu') {
          return row.component ?? '';
        }
        return '';
      },
      minWidth: 200,
      title: '组件',
    },
    {
      align: 'left',
      field: 'link',
      formatter: ({ row }) => {
        return row.type === 'link' ? (row.link ?? '') : '';
      },
      minWidth: 200,
      title: '外链地址',
    },
    {
      align: 'left',
      field: 'iframeSrc',
      formatter: ({ row }) => {
        return row.type === 'embedded' ? (row.iframeSrc ?? '') : '';
      },
      minWidth: 200,
      title: '内嵌地址',
    },
    {
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'append',
            text: '新增下级',
          },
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
