import type { RouteRecordStringComponent, UserInfo } from '@vben/types';

import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export type UserInfoVo = UserInfo & {
  roleIds: number[];
  type?: 'system' | 'agent';
  permissionCodes?: string[];
};

export const USER_STATUS = {
  normal: '正常',
  frozen: '冻结',
  deleted: '已删除',
};

export const USER_TYPE = {
  system: '系统用户',
  agent: '代理用户',
};

export const USER_STATUS_OPTIONS = Object.entries(USER_STATUS).map(
  ([value, label]) => ({
    value,
    label,
  }),
);

export const USER_TYPE_OPTIONS = Object.entries(USER_TYPE).map(
  ([value, label]) => ({
    value,
    label,
  }),
);

export const USER_STATUS_TAG_TYPE = {
  normal: 'success',
  frozen: 'danger',
  deleted: 'info',
};

export namespace UserApi {
  export type UserType = keyof typeof USER_TYPE;

  /** 创建用户接口参数 */
  export interface CreateUserParams {
    username: string;
    password: string;
    nickName: string;
    roleIds: number[];
    mobile: string;
    status: keyof typeof USER_STATUS;
    avatar: string;
    remark: string;
    type?: UserType;
  }

  /** 更新用户接口参数 */
  export interface UpdateUserParams {
    id: number;
    nickName: string;
    password: string;
    roleIds: number[];
    mobile: string;
    status: keyof typeof USER_STATUS;
    avatar: string;
    remark: string;
    type?: UserType;
  }

  /** 分页查询用户接口参数 */
  export interface PageUserParams {
    current: number;
    size: number;
    nickName?: string;
    type?: UserType;
  }

  /**
   * 分页查询用户信息
   */
  export interface PaginatedUser {
    /**
     * 头像链接
     */
    avatar: string;
    /**
     * 描述
     */
    remark: string;
    /**
     * id，用户id
     */
    id: number;
    /**
     * 手机号
     */
    mobile: string;
    /**
     * 昵称
     */
    nickName: string;
    /**
     * 用户名/账号
     */
    username?: string;
    /**
     * 状态 正常、冻结、删除
     */
    status: keyof typeof USER_STATUS;

    /**
     * 用户类型：system/agent
     */
    type: UserType;

    /**
     * 权限码列表（仅代理用户有此字段）
     */
    permissionCodes?: string[];
  }

  export interface AccessResult {
    codes: string[];
    routes: RouteRecordStringComponent[];
  }

  /** 代理用户下拉选项（GET /users/options，label=用户名，value=用户ID） */
  export interface OptionVo {
    label: string;
    value: number;
  }
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<UserInfoVo>('/users/info');
}

/** 获取当前登录用户的权限码与动态路由 */
export async function getAccessApi() {
  return requestClient.get<UserApi.AccessResult>('/users/access');
}

/**
 * 获取用户列表
 */
export async function getUserListApi(params: UserApi.PageUserParams) {
  return requestClient.get<PageResult<UserApi.PaginatedUser>>('/users', {
    params,
  });
}

/**
 * 创建用户
 */
export async function createUserApi(user: UserApi.CreateUserParams) {
  return requestClient.post('/users', user);
}

/**
 * 更新用户
 */
export async function updateUserApi(user: UserApi.UpdateUserParams) {
  return requestClient.put('/users', user);
}

/**
 * 删除用户
 */
export async function deleteUserApi(userId: number) {
  return requestClient.delete(`/users/${userId}`);
}

/**
 * 获取用户信息
 */
export async function getUserApi(userId: number) {
  return requestClient.get<UserInfoVo>(`/users/${userId}`);
}

/**
 * 代理用户下拉选项（归属代理等）；keyword 可选，模糊匹配用户名
 */
export async function getUserOptionsApi(keyword?: string) {
  return requestClient.get<UserApi.OptionVo[]>('/users/options', {
    params: keyword?.trim() ? { keyword: keyword.trim() } : {},
  });
}

/**
 * 更新个人资料接口参数
 */
export interface UpdateProfileParams {
  avatar: string;
  nickName: string;
  mobile: string;
  remark: string;
}

/**
 * 更新个人资料
 */
export async function updateProfileApi(params: UpdateProfileParams) {
  return requestClient.post('/users/profile', params);
}

/**
 * 更新用户权限接口参数
 */
export interface UpdatePermissionsParams {
  permissionCodes: string[];
}

/**
 * 更新用户权限
 */
export async function updateUserPermissionsApi(
  userId: number,
  params: UpdatePermissionsParams,
) {
  return requestClient.put(`/users/${userId}/permissions`, params);
}

/**
 * 代理权限码定义
 */
export const AGENT_PERMISSIONS = [
  { code: 'member:login:toggle', label: '允许控制会员登录' },
  { code: 'member:withdraw:toggle', label: '允许会员提现' },
  { code: 'member:balance:adjust', label: '允许加扣款操作' },
  { code: 'member:balance:gift', label: '允许赠送余额' },
] as const;

export type AgentPermissionCode = (typeof AGENT_PERMISSIONS)[number]['code'];
