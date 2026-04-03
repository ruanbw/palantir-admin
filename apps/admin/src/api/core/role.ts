import type { PageResult } from '#/types';

import { requestClient } from '#/api/request';

export namespace RoleApi {
  /** 分页查询角色接口参数 */
  export interface PageRoleParams {
    current: number;
    size: number;
    roleName?: string;
  }

  /** 下拉选项（label=角色名，value=角色ID） */
  export interface OptionVo {
    label: string;
    value: number;
  }

  /**
   * 分页查询角色信息
   */
  export interface Role {
    id?: number;
    roleName: string;
    roleCode: string;
    description: string;
    permissionIds?: number[];
  }
}

/**
 * 获取角色列表
 */
export async function getRoleListApi(params: RoleApi.PageRoleParams) {
  return requestClient.get<PageResult<RoleApi.Role>>('/roles', { params });
}

/**
 * 获取角色下拉选项（label/value），keyword 可选，模糊匹配角色名
 */
export async function getRoleOptionsApi(keyword?: string) {
  const trimmed = keyword?.trim();
  return requestClient.get<RoleApi.OptionVo[]>('/roles/options', {
    params: trimmed ? { keyword: trimmed } : {},
  });
}

/**
 * 创建角色
 */
export async function createRoleApi(role: RoleApi.Role) {
  return requestClient.post('/roles', role);
}

/**
 * 更新用户
 */
export async function updateRoleApi(role: RoleApi.Role) {
  return requestClient.put('/roles', role);
}

/**
 * 删除角色
 */
export async function deleteRoleApi(roleId: number) {
  return requestClient.delete(`/roles/${roleId}`);
}

/**
 * 获取角色信息
 */
export async function getRoleApi(roleId: number) {
  return requestClient.get<RoleApi.Role>(`/roles/${roleId}`);
}
