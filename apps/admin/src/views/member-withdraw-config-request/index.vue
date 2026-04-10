<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberWithdrawConfigRequestApi } from '#/api/core/member-withdraw-config-request';

import { onMounted } from 'vue';

import { Page } from '@vben/common-ui';

import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveMemberWithdrawConfigRequestApi,
  getMemberWithdrawConfigRequestPageApi,
  rejectMemberWithdrawConfigRequestApi,
} from '#/api';
import { useNetworkAddressCatalog } from '#/composables/useNetworkAddressCatalog';

import {
  useColumns,
  useGridFormSchema,
  WITHDRAW_CONFIG_REQUEST_STATUS_OPTIONS,
} from './data';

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

function statusLabel(status: string): string {
  const hit = WITHDRAW_CONFIG_REQUEST_STATUS_OPTIONS.find(
    (o) => o.value === status,
  );
  return hit?.label ?? status;
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>) {
  if (code === 'approve') {
    onApprove(row);
    return;
  }
  if (code === 'reject') {
    onReject(row);
  }
}

async function onApprove(
  row: MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo,
) {
  if (row.status !== 'pending') {
    message.warning('仅待审核申请可操作');
    return;
  }
  try {
    await approveMemberWithdrawConfigRequestApi(row.id);
    message.success('审核通过');
    await gridApi.reload();
  } catch {
    message.error('审核失败');
  }
}

async function onReject(
  row: MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo,
) {
  if (row.status !== 'pending') {
    message.warning('仅待审核申请可操作');
    return;
  }
  try {
    await rejectMemberWithdrawConfigRequestApi(row.id);
    message.success('已拒绝');
    await gridApi.reload();
  } catch {
    message.error('操作失败');
  }
}

const { loadCatalog, buildNetworkFilterOptions } = useNetworkAddressCatalog();

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: useGridFormSchema([]),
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
): MemberWithdrawConfigRequestApi.PageParams {
  const { timeRange, ...rest } = formValues ?? {};
  const params: MemberWithdrawConfigRequestApi.PageParams = {
    current: page.currentPage,
    size: page.pageSize,
    memberId: asOptionalNumber(rest.memberId),
    keyword: trimString(rest.keyword),
    agentUsername: trimString(rest.agentUsername),
    applyNetwork: trimString(rest.applyNetwork),
    applyCurrency: trimString(rest.applyCurrency),
    status: trimString(rest.status),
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
      params.createAtStart = start.format('YYYY-MM-DDTHH:mm:ss');
    if (dayjs.isDayjs(end))
      params.createAtEnd = end.format('YYYY-MM-DDTHH:mm:ss');
  }
  return params;
}

const gridOptions: DeepPartial<
  VxeTableGridOptions<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>
> = {
  columns: useColumns(onActionClick),
  height: 'auto',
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
        return await getMemberWithdrawConfigRequestPageApi({
          ...params,
          markRead: true,
        });
      },
    },
  },
};

const [Grid, gridApi] =
  useVbenVxeGrid<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>(
    {
      formOptions,
      gridOptions,
    },
  );

onMounted(async () => {
  await loadCatalog();
  gridApi.setState({
    formOptions: {
      schema: useGridFormSchema(buildNetworkFilterOptions()),
    },
  });
});
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="提现钱包设置申请">
      <template #user_info="{ row }">
        <div class="flex flex-col gap-0.5 text-sm/6 whitespace-normal">
          <div class="font-medium">
            {{ row.memberUsername ?? '-' }}
          </div>
          <div class="break-all whitespace-normal text-gray-600">
            {{ row.contact ?? '-' }}
          </div>
        </div>
      </template>

      <template #apply_info="{ row }">
        <div
          class="flex flex-col items-start gap-0.5 text-sm/6 whitespace-normal text-red-600"
        >
          <div>网络 {{ row.applyNetwork }}</div>
          <div>币种 {{ row.applyCurrency }}</div>
          <div class="break-all whitespace-normal">
            地址 {{ row.applyAddress }}
          </div>
        </div>
      </template>

      <template #status="{ row }">
        <span>{{ statusLabel(row.status) }}</span>
      </template>
    </Grid>
  </Page>
</template>
