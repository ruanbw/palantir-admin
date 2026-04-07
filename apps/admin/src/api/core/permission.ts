import { requestClient } from '#/api/request';

export namespace PermissionApi {
  export interface Permission {
    id?: number;
    parentId?: number;
    name?: string;
    type: 'button' | 'catalog' | 'embedded' | 'link' | 'menu';
    code?: string;
    path?: string;
    component?: string;
    title?: string;
    order?: number;
    redirect?: string;
    icon?: string;
    affixTab?: boolean;
    affixTabOrder?: number;
    keepAlive?: boolean;
    hideInMenu?: boolean;
    hideInTab?: boolean;
    hideInBreadcrumb?: boolean;
    hideChildrenInMenu?: boolean;
    menuVisibleWithForbidden?: boolean;
    activeIcon?: string;
    activePath?: string;
    badge?: string;
    badgeType?: 'dot' | 'normal';
    badgeVariants?:
      | 'default'
      | 'destructive'
      | 'primary'
      | 'success'
      | 'warning'
      | string;
    iframeSrc?: string;
    link?: string;
    query?: Record<string, any>;
    authority?: string[];
    fullPathKey?: boolean;
    ignoreAccess?: boolean;
    maxNumOfOpenTab?: number;
    openInNewWindow?: boolean;
    noBasicLayout?: boolean;
    children?: Permission[];
  }
}

/** 获取权限树 */
export async function getPermissionTreeApi() {
  return requestClient.get<PermissionApi.Permission[]>('/permissions');
}

/** 查询单条权限 */
export async function getPermissionApi(id: number) {
  return requestClient.get<PermissionApi.Permission>(`/permissions/${id}`);
}

/** 新增权限 */
export async function createPermissionApi(data: PermissionApi.Permission) {
  return requestClient.post('/permissions', data);
}

/** 更新权限 */
export async function updatePermissionApi(data: PermissionApi.Permission) {
  return requestClient.put('/permissions', data);
}

/** 删除权限 */
export async function deletePermissionApi(id: number) {
  return requestClient.delete(`/permissions/${id}`);
}

export interface AgentPermissionItem {
  code: string;
  label: string;
}

/** 获取代理权限列表 */
export async function getAgentPermissionsApi() {
  return requestClient.get<AgentPermissionItem[]>('/permissions/agent');
}
