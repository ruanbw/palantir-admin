import { fetchEventSource } from '@microsoft/fetch-event-source';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';

import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { useAccessStore } from '@vben/stores';

import { Modal } from 'ant-design-vue';

import { useAuthStore } from '#/store';

type LoginRequestCreatedPayload = {
  requestId: string;
  username?: string;
  loginType?: string;
  ip?: string;
  userAgent?: string;
  createdAt?: string;
};

export function useAgentLoginRequestSse() {
  const accessStore = useAccessStore();
  const router = useRouter();

  const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

  const connected = ref(false);
  const seen = new Set<string>();
  const abortController = ref<AbortController | null>(null);
  const activeRunId = ref(0);

  const enabled = computed(
    () => Boolean(accessStore.accessToken) && accessStore.userType !== 'agent',
  );

  function sleep(ms: number, signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
        return;
      }
      const t = window.setTimeout(() => {
        cleanup();
        resolve();
      }, ms);
      const onAbort = () => {
        cleanup();
        reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
      };
      const cleanup = () => {
        window.clearTimeout(t);
        signal.removeEventListener('abort', onAbort);
      };
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }

  function stop() {
    activeRunId.value += 1; // 让旧的重连循环自然退出
    abortController.value?.abort();
    abortController.value = null;
    connected.value = false;
  }

  function showPopup(payload: LoginRequestCreatedPayload) {
    const requestId = payload.requestId;
    if (!requestId) return;
    if (seen.has(requestId)) return;
    seen.add(requestId);

    Modal.confirm({
      title: '代理登录请求',
      content: `${payload.username ?? '-'} 发起代理登录\nIP: ${payload.ip ?? '-'}\n时间: ${payload.createdAt ?? '-'}`,
      okText: '去审核',
      cancelText: '稍后',
      async onOk() {
        await router.push({
          path: '/system/agent-login-requests',
          query: { requestId },
        });
      },
    });
  }

  function buildSseUrl(rawApiURL: string, path: string) {
    const api = (rawApiURL || '').trim();
    // apiURL 为绝对地址：直接拼接到后端域名
    if (/^https?:\/\//i.test(api)) {
      return new URL(path, api).toString();
    }
    // apiURL 为相对地址（开发环境常见：/api）：拼成相对 URL 走 Vite proxy
    const prefix = api ? (api.startsWith('/') ? api : `/${api}`) : '';
    return `${prefix}${path}`;
  }

  async function start() {
    stop();
    const ac = new AbortController();
    abortController.value = ac;
    connected.value = false;
    const runId = activeRunId.value;

    const url = buildSseUrl(apiURL, '/auth/login-requests/stream');
    let attempt = 0;

    void (async () => {
      while (!ac.signal.aborted && runId === activeRunId.value) {
        const token = accessStore.accessToken;
        try {
          await fetchEventSource(url, {
            method: 'GET',
            signal: ac.signal,
            credentials: 'include',
            headers: {
              Authentication: token ?? '',
              'Accept-Language': preferences.app.locale,
            },
            async onopen(res) {
              if (!res.ok) {
                connected.value = false;
                if (res.status === 401) {
                  // 会话已失效，停止重连并触发登出
                  stop();
                  const accessStore = useAccessStore();
                  const authStore = useAuthStore();
                  accessStore.setAccessToken(null);
                  await authStore.logout();
                  throw new Error('SSE_AUTH_EXPIRED');
                }
                throw new Error(`SSE open failed: ${res.status}`);
              }
              attempt = 0; // 成功建立连接后重置退避
            },
            onmessage(msg) {
              const eventName = (msg.event || '').toLowerCase();
              if (eventName === 'connected') {
                connected.value = true;
                return;
              }
              if (eventName === 'heartbeat') {
                // 服务端心跳，连接存活，无需处理
                return;
              }
              if (eventName === 'login_request_created') {
                try {
                  const payload = JSON.parse(msg.data) as LoginRequestCreatedPayload;
                  showPopup(payload);
                } catch {
                  // ignore invalid payload
                }
              }
            },
            onclose() {
              connected.value = false;
              // onclose 不抛错时 fetchEventSource 会正常返回，交给外层 while 触发重连
            },
            onerror(err) {
              connected.value = false;
              throw err;
            },
          });
        } catch {
          // 忽略错误，按退避策略重连；如果是 stop() 导致的 abort，while 会退出
        }

        if (ac.signal.aborted || runId !== activeRunId.value) break;

        attempt += 1;
        const backoff = Math.min(30_000, 1000 * 2 ** Math.min(attempt, 5)); // 1s,2s,4s,8s,16s,32s(封顶30s)
        try {
          await sleep(backoff, ac.signal);
        } catch {
          break;
        }
      }
    })().catch(() => {
      // 避免未处理的 Promise rejection
    });
  }

  watch(
    enabled,
    (val) => {
      if (val) start();
      else stop();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    stop();
  });

  return {
    connected,
    stop,
    start,
  };
}

