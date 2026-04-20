import type { Recordable, UserInfo } from '@vben/types';

import type { AuthApi } from '#/api';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import {
  getLoginRequestStatusApi,
  getUserInfoApi,
  logoutApi,
  pwdSignInApi,
} from '#/api';
import { $t } from '#/locales';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();

  const loginLoading = ref(false);
  const loginError = ref<null | string>(null);
  const pendingRequestId = ref<null | string>(null);
  const pendingStartedAt = ref<null | number>(null);

  // 轮询策略：每 3 秒一次，最长 5 分钟
  const POLL_INTERVAL_MS = 3000;
  const POLL_TIMEOUT_MS = 5 * 60 * 1000;
  let pendingAbortController: AbortController | null = null;

  function sleep(ms: number, signal?: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const timer = window.setTimeout(() => resolve(), ms);
      signal?.addEventListener(
        'abort',
        () => {
          window.clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        },
        { once: true },
      );
    });
  }

  function cancelPendingLogin() {
    pendingAbortController?.abort();
    pendingAbortController = null;
    pendingRequestId.value = null;
    pendingStartedAt.value = null;
  }

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;
      loginError.value = null;

      const signInApi = pwdSignInApi;

      // 约定：管理端仅两类登录：SYSTEM / AGENT
      // - SYSTEM：立即返回 token
      // - AGENT：可能返回 pending，需要轮询等待审核通过后才返回 token
      const typedParams = params as AuthApi.PwdSigninParams;
      const loginType = (typedParams as any)?.loginType ?? 'SYSTEM';
      const signInRes: any = await signInApi(typedParams as any);

      async function finalizeLogin(accessToken: string) {
        accessStore.setAccessToken(accessToken);

        const fetchUserInfoResult = await fetchUserInfo();
        userInfo = fetchUserInfoResult;

        userStore.setUserInfo(userInfo);
        userStore.setUserRoles(userInfo?.roles || []);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(
                userInfo.homePath || preferences.app.defaultHomePath,
              );
        }

        if (userInfo?.nickName) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.nickName}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }

      // 兼容：后端可能没有 status 字段，直接返回 token
      if (signInRes?.accessToken && signInRes?.status !== 'pending') {
        await finalizeLogin(signInRes.accessToken);
        return { userInfo };
      }

      // 仅代理登录才进入 pending 轮询
      if (loginType !== 'AGENT') {
        loginError.value = $t('authentication.loginFailed') || '登录失败';
        return { userInfo };
      }

      if (signInRes?.status === 'denied') {
        loginError.value = signInRes?.message || '登录被拒绝';
        return { userInfo };
      }

      if (signInRes?.status !== 'pending' || !signInRes?.requestId) {
        loginError.value = $t('authentication.loginFailed') || '登录失败';
        return { userInfo };
      }

      // pending：开始轮询
      cancelPendingLogin();
      pendingAbortController = new AbortController();
      const signal = pendingAbortController.signal;
      pendingRequestId.value = signInRes.requestId;
      pendingStartedAt.value = Date.now();

      const deadline = Date.now() + POLL_TIMEOUT_MS;
      while (Date.now() < deadline) {
        await sleep(POLL_INTERVAL_MS, signal);
        const statusRes: any = await getLoginRequestStatusApi(
          pendingRequestId.value!,
        );
        if (statusRes?.status === 'pending') continue;
        if (statusRes?.status === 'denied') {
          loginError.value = statusRes?.message || '登录被拒绝';
          return { userInfo };
        }
        if (statusRes?.status === 'allowed' && statusRes?.accessToken) {
          await finalizeLogin(statusRes.accessToken);
          return { userInfo };
        }
        // 防御：未知状态/缺 token
        loginError.value = $t('authentication.loginFailed') || '登录失败';
        return { userInfo };
      }

      loginError.value = '等待审核超时，请稍后重试';
      return { userInfo };
    } catch (error: any) {
      // vben request 会自己 message.error，这里只补充表单内可用的信息
      loginError.value = error?.message || loginError.value || '登录失败';
    } finally {
      loginLoading.value = false;
      cancelPendingLogin();
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    try {
      await logoutApi();
    } catch {
      // 不做任何处理
    }
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    let userInfo: null | UserInfo = null;
    userInfo = await getUserInfoApi();

    // 代理用户默认首页为会员管理
    if (userInfo?.type === 'agent' && !userInfo.homePath) {
      userInfo.homePath = '/member';
    }

    userStore.setUserInfo(userInfo);

    // 设置用户类型
    if (userInfo?.type) {
      accessStore.setUserType(userInfo.type);
    }
    // 设置权限码
    const accessCodes: string[] = [];
    if (userInfo?.permissionCodes && userInfo.permissionCodes.length > 0) {
      accessCodes.push(...userInfo.permissionCodes);
    }
    accessCodes.push(userInfo.type);

    accessStore.setAccessCodes(accessCodes);
    return userInfo;
  }

  function $reset() {
    loginLoading.value = false;
    loginError.value = null;
    cancelPendingLogin();
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    loginError,
    pendingRequestId,
    pendingStartedAt,
    cancelPendingLogin,
    logout,
  };
});
