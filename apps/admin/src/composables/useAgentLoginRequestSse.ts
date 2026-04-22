import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { useAccessStore } from '@vben/stores';

import { Modal } from 'ant-design-vue';

import { getLoginRequestListApi } from '#/api';

type LoginRequestRow = {
  requestId: string;
  username?: string;
  loginType?: string;
  ip?: string;
  userAgent?: string;
  createdAt?: string;
};

const POLL_INTERVAL_MS = 5_000;
const audio = new Audio('/xm3463.mp3');
audio.loop = true;

export function useAgentLoginRequestSse() {
  const accessStore = useAccessStore();
  const router = useRouter();

  const connected = ref(false);
  const seen = new Set<string>();
  let timer: ReturnType<typeof setInterval> | null = null;

  const enabled = computed(
    () => Boolean(accessStore.accessToken) && accessStore.userType !== 'agent',
  );

  function showPopup(payload: LoginRequestRow) {
    const requestId = payload.requestId;
    if (!requestId) return;
    if (seen.has(requestId)) return;
    seen.add(requestId);

    audio.currentTime = 0;
    audio.play().catch(() => {});

    Modal.confirm({
      title: '代理登录请求',
      content: `${payload.username ?? '-'} 发起代理登录\nIP: ${payload.ip ?? '-'}\n时间: ${payload.createdAt ?? '-'}`,
      okText: '去审核',
      cancelText: '稍后',
      async onOk() {
        audio.pause();
        await router.push({
          path: '/system/agent-login-requests',
          query: { requestId },
        });
      },
      onCancel() {
        audio.pause();
      },
    });
  }

  async function poll() {
    try {
      const res = await getLoginRequestListApi({ status: 'pending' });
      connected.value = true;
      const list = (res as any)?.data ?? res;
      if (!Array.isArray(list)) return;
      for (const item of list) {
        if (item.requestId && !seen.has(item.requestId)) {
          showPopup(item as LoginRequestRow);
        }
      }
    } catch {
      connected.value = false;
    }
  }

  function start() {
    stop();
    poll();
    timer = setInterval(poll, POLL_INTERVAL_MS);
  }

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    connected.value = false;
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
