import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  export type LoginType = 'SYSTEM' | 'AGENT';

  /** 密码登录接口参数 */
  export interface PwdSigninParams {
    username: string;
    password: string;
    /**
     * 管理端登录类型：
     * - SYSTEM：系统用户登录（现有流程）
     * - AGENT：代理用户登录（可能进入 pending 轮询等待审核）
     */
    loginType?: LoginType;
  }

  /** 注册接口参数 */
  export interface UsernameSignupParams {
    username: string;
    password: string;
    confirmPassword: string;
  }

  export interface AllowedLoginResult {
    status?: 'allowed';
    accessToken: string;
    tokenName?: string;
  }

  export interface PendingLoginResult {
    status: 'pending';
    requestId: string;
    message?: string;
  }

  export interface DeniedLoginResult {
    status: 'denied';
    message?: string;
  }

  export type PwdSigninResult =
    | AllowedLoginResult
    | PendingLoginResult
    | DeniedLoginResult;

  export interface LoginRequestStatusResult {
    status: 'pending' | 'allowed' | 'denied';
    accessToken?: string;
    tokenName?: string;
    message?: string;
  }

  export interface LoginRequestRow {
    requestId: string;
    username: string;
    loginType: LoginType;
    status: 'pending' | 'allowed' | 'denied';
    createdAt?: string;
    ip?: string;
    userAgent?: string;
    message?: string;
  }
}

/**
 * 密码登录
 */
export async function pwdSignInApi(data: AuthApi.PwdSigninParams) {
  // 兼容后端旧实现：可能直接返回 { accessToken, tokenName }（无 status 字段）
  return requestClient.post<AuthApi.PwdSigninResult>('/auth/pwd_signin', data);
}

/**
 * 查询代理登录请求状态（轮询）
 */
export async function getLoginRequestStatusApi(requestId: string) {
  return requestClient.get<AuthApi.LoginRequestStatusResult>(
    `/auth/login-requests/${encodeURIComponent(requestId)}`,
  );
}

/**
 * （系统管理页）查询登录请求列表（建议仅返回 pending）
 */
export async function getLoginRequestListApi(params?: {
  requestId?: string;
  status?: 'pending' | 'allowed' | 'denied';
  loginType?: AuthApi.LoginType;
  username?: string;
}) {
  return requestClient.get<AuthApi.LoginRequestRow[]>(
    '/auth/login-requests',
    { params },
  );
}

/**
 * （系统管理页）允许代理登录
 */
export async function approveLoginRequestApi(requestId: string) {
  return requestClient.post<boolean>(
    `/auth/login-requests/${encodeURIComponent(requestId)}/approve`,
  );
}

/**
 * （系统管理页）拒绝代理登录
 */
export async function rejectLoginRequestApi(requestId: string, reason?: string) {
  return requestClient.post<boolean>(
    `/auth/login-requests/${encodeURIComponent(requestId)}/reject`,
    reason ? { reason } : {},
  );
}

/**
 * 用户名注册
 */
export async function usernameSignupApi(data: AuthApi.UsernameSignupParams) {
  return requestClient.post('/auth/pwd_signup', data);
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.get('/auth/signout');
}
