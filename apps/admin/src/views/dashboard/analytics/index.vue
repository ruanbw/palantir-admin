<script lang="ts" setup>
import type { AnalysisOverviewItem } from '@vben/common-ui';
import type { TabOption } from '@vben/types';

import { computed, onMounted, ref } from 'vue';

import {
  AnalysisChartCard,
  AnalysisChartsTabs,
  AnalysisOverview,
} from '@vben/common-ui';
import {
  SvgBellIcon,
  SvgCakeIcon,
  SvgCardIcon,
  SvgDownloadIcon,
} from '@vben/icons';

import { getDashboardStatsApi } from '#/api/core';

import AnalyticsTrends from './analytics-trends.vue';
import AnalyticsVisitsData from './analytics-visits-data.vue';
import AnalyticsVisitsSales from './analytics-visits-sales.vue';
import AnalyticsVisitsSource from './analytics-visits-source.vue';
import AnalyticsVisits from './analytics-visits.vue';

function toAmount2(v: number | string | undefined | null) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n)) return 0;
  return Number(n.toFixed(2));
}

const stats = ref({
  todayNewFormalMemberCount: 0,
  productTotalCount: 0,
  todayWithdrawalMemberCount: 0,
  todayWithdrawalAmount: 0 as number | string,
  todayRechargeMemberCount: 0,
  todayRechargeAmount: 0 as number | string,
});

onMounted(async () => {
  const res = await getDashboardStatsApi();
  stats.value = { ...stats.value, ...res };
});

const overviewItems = computed((): AnalysisOverviewItem[] => [
  {
    icon: SvgCardIcon,
    title: '正式用户新增(人)',
    totalTitle: '今日正式新增用户',
    totalValue: stats.value.todayNewFormalMemberCount,
    value: stats.value.todayNewFormalMemberCount,
  },
  {
    icon: SvgCakeIcon,
    title: '商品总数(个)',
    totalTitle: '商品总数',
    totalValue: stats.value.productTotalCount,
    value: 0,
  },
  {
    icon: SvgDownloadIcon,
    title: '提现人数(人)',
    totalTitle: '今日新增提现人数',
    totalValue: stats.value.todayWithdrawalMemberCount,
    value: stats.value.todayWithdrawalMemberCount,
  },
  {
    icon: SvgBellIcon,
    title: '提现金额(USDT)',
    totalTitle: '今日新增提现',
    totalValue: toAmount2(stats.value.todayWithdrawalAmount),
    value: 0,
  },
  {
    icon: SvgCardIcon,
    title: '充值人数(人)',
    totalTitle: '今日新增充值人数',
    totalValue: stats.value.todayRechargeMemberCount,
    value: stats.value.todayRechargeMemberCount,
  },
  {
    icon: SvgCakeIcon,
    title: '充值金额(USDT)',
    totalTitle: '今日新增充值',
    totalValue: toAmount2(stats.value.todayRechargeAmount),
    value: 0,
  },
  {
    icon: SvgDownloadIcon,
    title: '招募人数(人)',
    totalTitle: '今日新增头单',
    totalValue: 0,
    value: 0,
  },
  {
    icon: SvgBellIcon,
    title: '转账金额(USDT)',
    totalTitle: '今日新增介绍',
    totalValue: 0,
    value: 0,
  },
]);

const chartTabs: TabOption[] = [
  {
    label: '流量趋势',
    value: 'trends',
  },
  {
    label: '月访问量',
    value: 'visits',
  },
];
</script>

<template>
  <div class="p-5">
    <AnalysisOverview :items="overviewItems" />
    <AnalysisChartsTabs :tabs="chartTabs" class="mt-5">
      <template #trends>
        <AnalyticsTrends />
      </template>
      <template #visits>
        <AnalyticsVisits />
      </template>
    </AnalysisChartsTabs>

    <div class="mt-5 w-full md:flex">
      <AnalysisChartCard class="mt-5 md:mr-4 md:mt-0 md:w-1/3" title="访问数量">
        <AnalyticsVisitsData />
      </AnalysisChartCard>
      <AnalysisChartCard class="mt-5 md:mr-4 md:mt-0 md:w-1/3" title="访问来源">
        <AnalyticsVisitsSource />
      </AnalysisChartCard>
      <AnalysisChartCard class="mt-5 md:mt-0 md:w-1/3" title="访问来源">
        <AnalyticsVisitsSales />
      </AnalysisChartCard>
    </div>
  </div>
</template>
