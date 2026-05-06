<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Badge, Button, notification, Space, Spin } from 'ant-design-vue';

import { getMemberPendingStatsApi } from '#/api';

const router = useRouter();
const route = useRoute();

const loading = ref(false);
const withdrawalCount = ref(0);
const rechargeFillCount = ref(0);
const withdrawConfigRequestCount = ref(0);

const audio = new Audio('/xm3463.mp3');
audio.loop = true;
const NOTIFICATION_KEY = 'pending-stats-alert';
let alertActive = false;

/** 点击时记录当前 count 作为阈值，count 不超过阈值时不显示徽标 */
const dismissedThreshold = reactive({
  withdrawal: 0,
  rechargeAddress: 0,
  withdrawConfig: 0,
});

const withdrawalBadgeCount = computed(() => {
  if (route.name === 'MemberWithdrawalList') return 0;
  const count = withdrawalCount.value;
  return count > dismissedThreshold.withdrawal ? count : 0;
});
const rechargeAddressBadgeCount = computed(() => {
  if (route.name === 'MemberRechargeAddressChangeRequestList') return 0;
  const count = rechargeFillCount.value;
  return count > dismissedThreshold.rechargeAddress ? count : 0;
});
// const withdrawConfigBadgeCount = computed(() => {
//   if (route.name === 'MemberWithdrawConfigRequestList') return 0;
//   const count = withdrawConfigRequestCount.value;
//   return count > dismissedThreshold.withdrawConfig ? count : 0;
// });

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
  if (withdrawalCount.value > dismissedThreshold.withdrawal) {
    dismissedThreshold.withdrawal = withdrawalCount.value;
    router.push({ name: 'MemberWithdrawalList' });
  } else if (rechargeFillCount.value > dismissedThreshold.rechargeAddress) {
    dismissedThreshold.rechargeAddress = rechargeFillCount.value;
    router.push({ name: 'MemberRechargeAddressChangeRequestList' });
  } else if (
    withdrawConfigRequestCount.value > dismissedThreshold.withdrawConfig
  ) {
    dismissedThreshold.withdrawConfig = withdrawConfigRequestCount.value;
    router.push({ name: 'MemberWithdrawConfigRequestList' });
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

watch(
  [withdrawalCount, rechargeFillCount, withdrawConfigRequestCount],
  ([newW, newR, newC], [oldW, oldR, oldC]) => {
    const increased = newW > oldW || newR > oldR || newC > oldC;
    const anyPending = newW > 0 || newR > 0 || newC > 0;

    if (anyPending && (increased || !alertActive)) {
      startAlert();
    } else if (!anyPending && alertActive) {
      stopAlert();
    }
  },
);

onUnmounted(() => {
  if (statsPollTimer) clearInterval(statsPollTimer);
  if (stayTickTimer) clearInterval(stayTickTimer);
  stopAlert();
  audio.src = '';
});

function goWithdrawals() {
  stopAlert();
  dismissedThreshold.withdrawal = withdrawalCount.value;
  router.push({ name: 'MemberWithdrawalList' });
}

function goRechargeAddressChange() {
  stopAlert();
  dismissedThreshold.rechargeAddress = rechargeFillCount.value;
  router.push({ name: 'MemberRechargeAddressChangeRequestList' });
}

// function goWithdrawConfigRequests() {
//   stopAlert();
//   dismissedThreshold.withdrawConfig = withdrawConfigRequestCount.value;
//   router.push({ name: 'MemberWithdrawConfigRequestList' });
// }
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
            class="px-1.5! text-xs! text-muted-foreground hover:text-foreground"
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
            class="px-1.5! text-xs! text-muted-foreground hover:text-foreground"
            @click="goRechargeAddressChange"
          >
            充值地址
          </Button>
        </Badge>
        <!-- <Badge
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
        </Badge> -->
      </Space>
    </Spin>
    <span class="text-xs whitespace-nowrap text-red-600">
      已停留{{ staySeconds }}秒
    </span>
  </div>
</template>
