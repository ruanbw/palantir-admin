<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Badge, Button, notification, Space, Spin } from 'ant-design-vue';

import { getMemberPendingStatsApi } from '#/api';

const router = useRouter();
const route = useRoute();

const PENDING_STATS_ROUTE_NAMES = new Set([
  'MemberRechargeAddressChangeRequestList',
  'MemberWithdrawalList',
  'MemberWithdrawConfigRequestList',
]);

const loading = ref(false);
const withdrawalCount = ref(0);
const rechargeFillCount = ref(0);
const withdrawConfigRequestCount = ref(0);

const audio = new Audio('/xm3463.mp3');
audio.loop = true;
const NOTIFICATION_KEY = 'pending-stats-alert';
let alertActive = false;

/** 进入对应列表页后隐藏该入口徽标，避免跳转后仍显示或轮询回刷 */
const withdrawalBadgeCount = computed(() =>
  route.name === 'MemberWithdrawalList' ? 0 : withdrawalCount.value,
);
const rechargeAddressBadgeCount = computed(() =>
  route.name === 'MemberRechargeAddressChangeRequestList'
    ? 0
    : rechargeFillCount.value,
);
const withdrawConfigBadgeCount = computed(() =>
  route.name === 'MemberWithdrawConfigRequestList'
    ? 0
    : withdrawConfigRequestCount.value,
);

const hasPending = computed(
  () =>
    withdrawalCount.value > 0 ||
    rechargeFillCount.value > 0 ||
    withdrawConfigRequestCount.value > 0,
);

/** 距上一次定时轮询以来的停留秒数（每次轮询结束后会归零重新计） */
const staySeconds = ref(0);

function startAlert() {
  if (alertActive) return;
  alertActive = true;
  audio.play().catch(() => {
    /* 浏览器阻止自动播放，用户点击通知后可恢复 */
  });
  notification.warning({
    key: NOTIFICATION_KEY,
    message: '待审核提醒',
    description: '有新的待审核项目，点击前往处理',
    duration: 0,
    placement: 'topRight',
    onClick: () => {
      navigateToPending();
    },
  });
}

function stopAlert() {
  if (!alertActive) return;
  alertActive = false;
  audio.pause();
  audio.currentTime = 0;
  notification.close(NOTIFICATION_KEY);
}

function navigateToPending() {
  stopAlert();
  if (withdrawalCount.value > 0) {
    goWithdrawals();
  } else if (rechargeFillCount.value > 0) {
    goRechargeAddressChange();
  } else if (withdrawConfigRequestCount.value > 0) {
    goWithdrawConfigRequests();
  }
}

async function fetchStats(resetStayAfterPoll = false) {
  loading.value = true;
  try {
    const data = await getMemberPendingStatsApi();
    withdrawalCount.value = Number(data.pendingWithdrawalCount) || 0;
    rechargeFillCount.value =
      Number(data.pendingRechargeAddressChangeFillCount) || 0;
    withdrawConfigRequestCount.value =
      Number(data.pendingWithdrawConfigRequestCount) || 0;
  } catch {
    /* 静默失败，保留上次或 0 */
  } finally {
    loading.value = false;
    if (resetStayAfterPoll) {
      staySeconds.value = 0;
    }
  }
}

let statsPollTimer: ReturnType<typeof setInterval> | undefined;
let stayTickTimer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  fetchStats(false);
  statsPollTimer = setInterval(() => fetchStats(true), 20_000);
  stayTickTimer = setInterval(() => {
    staySeconds.value += 1;
  }, 1000);
});

/** 进入待办列表后分页会 markRead，略延迟再拉一次徽标 */
watch(
  () => route.name,
  (name) => {
    if (name && PENDING_STATS_ROUTE_NAMES.has(String(name))) {
      setTimeout(() => fetchStats(false), 400);
    }
  },
);

watch(hasPending, (pending) => {
  if (pending && !alertActive) {
    startAlert();
  } else if (!pending && alertActive) {
    stopAlert();
  }
});

onUnmounted(() => {
  if (statsPollTimer) clearInterval(statsPollTimer);
  if (stayTickTimer) clearInterval(stayTickTimer);
  stopAlert();
  audio.src = '';
});

function goWithdrawals() {
  stopAlert();
  router.push({ name: 'MemberWithdrawalList' });
}

function goRechargeAddressChange() {
  stopAlert();
  router.push({ name: 'MemberRechargeAddressChangeRequestList' });
}

function goWithdrawConfigRequests() {
  stopAlert();
  router.push({ name: 'MemberWithdrawConfigRequestList' });
}
</script>

<template>
  <div class="flex items-center gap-2">
    <Spin :spinning="loading" size="small">
      <Space :size="4" class="text-nowrap">
        <Badge
          :count="withdrawalBadgeCount"
          :overflow-count="99"
          :show-zero="false"
        >
          <Button
            type="text"
            size="small"
            class="hover:text-foreground text-muted-foreground px-1.5! text-xs!"
            @click="goWithdrawals"
          >
            待审提现
          </Button>
        </Badge>
        <Badge
          :count="rechargeAddressBadgeCount"
          :overflow-count="99"
          :show-zero="false"
        >
          <Button
            type="text"
            size="small"
            class="hover:text-foreground text-muted-foreground px-1.5! text-xs!"
            @click="goRechargeAddressChange"
          >
            充值地址
          </Button>
        </Badge>
        <Badge
          :count="withdrawConfigBadgeCount"
          :overflow-count="99"
          :show-zero="false"
        >
          <Button
            type="text"
            size="small"
            class="hover:text-foreground text-muted-foreground px-1.5! text-xs!"
            @click="goWithdrawConfigRequests"
          >
            钱包设置
          </Button>
        </Badge>
      </Space>
    </Spin>
    <span class="text-xs whitespace-nowrap text-red-600">
      已停留{{ staySeconds }}秒
    </span>
  </div>
</template>
