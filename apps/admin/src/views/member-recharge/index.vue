<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberRechargeApi } from '#/api/core/member-recharge';

import { ref } from 'vue';

import dayjs from 'dayjs';

import { Page, useVbenModal } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getMemberRechargeDetailApi, getMemberRechargePageApi } from '#/api';

import { useColumns, useGridFormSchema } from './data';

function trimString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value === '' || value === undefined || value === null) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

const detailData = ref<MemberRechargeApi.MemberRechargeDetailVo | null>(null);

function formatMoneyLabel(row: MemberRechargeApi.MemberRechargePageVo) {
  const cur = row.currency === 'USD' ? '美元' : row.currency;
  return `${row.amount} ${cur}`;
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<MemberRechargeApi.MemberRechargePageVo>) {
  if (code === 'detail' && row.id) {
    onViewDetail(row.id);
  }
}

async function onViewDetail(id: number) {
  try {
    const detail = await getMemberRechargeDetailApi(id);
    detailModalApi.setData(detail).open();
  } catch {
    message.error('充值记录不存在');
  }
}

const [DetailModal, detailModalApi] = useVbenModal({
  showConfirmButton: false,
  showCancelButton: true,
  cancelText: '关闭',
  onCancel() {
    detailModalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      detailData.value =
        detailModalApi.getData<MemberRechargeApi.MemberRechargeDetailVo>() ??
        null;
    } else {
      detailData.value = null;
    }
  },
});

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: useGridFormSchema(),
  showCollapseButton: true,
  submitButtonOptions: {
    content: '查询',
  },
  submitOnChange: false,
  submitOnEnter: false,
};

function buildQueryParams(
  page: { currentPage: number; pageSize: number },
  formValues: Record<string, unknown> | undefined,
): MemberRechargeApi.PageMemberRechargeParams {
  const { timeRange, ...rest } = formValues ?? {};
  const params: MemberRechargeApi.PageMemberRechargeParams = {
    current: page.currentPage,
    size: page.pageSize,
    memberId: asOptionalNumber(rest.memberId),
    keyword: trimString(rest.keyword),
    agentUsername: trimString(rest.agentUsername),
    rechargeType: trimString(rest.rechargeType),
    minAmount: asOptionalNumber(rest.minAmount),
    maxAmount: asOptionalNumber(rest.maxAmount),
  };
  if (
    timeRange &&
    Array.isArray(timeRange) &&
    timeRange.length === 2 &&
    timeRange[0] &&
    timeRange[1]
  ) {
    const [start, end] = timeRange as [dayjs.Dayjs, dayjs.Dayjs];
    if (dayjs.isDayjs(start))
      params.rechargeAtStart = start.format('YYYY-MM-DDTHH:mm:ss');
    if (dayjs.isDayjs(end))
      params.rechargeAtEnd = end.format('YYYY-MM-DDTHH:mm:ss');
  }
  return params;
}

const gridOptions: DeepPartial<
  VxeTableGridOptions<MemberRechargeApi.MemberRechargePageVo>
> = {
  columns: useColumns(onActionClick),
  rowConfig: { keyField: 'id' },
  keepSource: true,
  pagerConfig: {},
  toolbarConfig: {
    custom: true,
    export: false,
    refresh: true,
    zoom: true,
  },
  proxyConfig: {
    response: {
      result: 'records',
    },
    ajax: {
      query: async ({ page }: any, formValues: any) => {
        const params = buildQueryParams(page, formValues);
        return await getMemberRechargePageApi(params);
      },
    },
  },
};

const [Grid] = useVbenVxeGrid<MemberRechargeApi.MemberRechargePageVo>({
  formOptions,
  gridOptions,
});

function currencyLabel(currency: string) {
  return currency === 'USD' ? '美元' : currency;
}
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="充值记录">
      <template #recharge_amount="{ row }">
        <span class="font-medium text-red-600">
          {{ formatMoneyLabel(row) }}
        </span>
      </template>
      <template #recharge_type="{ row }">
        <span class="text-red-600">
          {{ row.rechargeType }}
        </span>
      </template>
    </Grid>

    <DetailModal class="w-[640px]" title="充值记录详情">
      <div
        v-if="detailData"
        class="max-h-[70vh] space-y-4 overflow-y-auto text-sm"
      >
        <div class="grid grid-cols-2 gap-x-4 gap-y-2">
          <div class="text-gray-500">记录ID</div>
          <div>{{ detailData.id }}</div>
          <div class="text-gray-500">会员ID</div>
          <div>{{ detailData.memberId }}</div>
          <div class="text-gray-500">归属代理</div>
          <div>{{ detailData.agentUsername ?? '-' }}</div>
          <div class="text-gray-500">用户</div>
          <div>{{ detailData.memberUsername }}</div>
          <div class="text-gray-500">手机号</div>
          <div class="break-all">
            {{ detailData.contact ?? '-' }}
          </div>
          <div class="text-gray-500">充值金额</div>
          <div class="text-red-600 font-medium">
            {{ detailData.amount }} {{ currencyLabel(detailData.currency) }}
          </div>
          <div class="text-gray-500">充值类型</div>
          <div class="text-red-600">
            {{ detailData.rechargeType }}
          </div>
          <div class="text-gray-500">充值时间</div>
          <div>
            {{
              detailData.rechargeAt
                ? formatDateTime(detailData.rechargeAt)
                : '-'
            }}
          </div>
          <div class="text-gray-500">创建时间</div>
          <div>
            {{
              detailData.createAt ? formatDateTime(detailData.createAt) : '-'
            }}
          </div>
          <div class="text-gray-500">更新时间</div>
          <div>
            {{
              detailData.updateAt ? formatDateTime(detailData.updateAt) : '-'
            }}
          </div>
        </div>
      </div>
    </DetailModal>
  </Page>
</template>
