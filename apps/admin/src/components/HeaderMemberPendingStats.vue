<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Badge, Button, Space, Spin } from 'ant-design-vue';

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

/** 距上一次定时轮询以来的停留秒数（每次轮询结束后会归零重新计） */
const staySeconds = ref(0);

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

onUnmounted(() => {
  if (statsPollTimer) clearInterval(statsPollTimer);
  if (stayTickTimer) clearInterval(stayTickTimer);
});

function goWithdrawals() {
  router.push({ name: 'MemberWithdrawalList' });
}

function goRechargeAddressChange() {
  router.push({ name: 'MemberRechargeAddressChangeRequestList' });
}

function goWithdrawConfigRequests() {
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
