<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberWithdrawalApi } from '#/api/core/member-withdrawal';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { message, Modal } from 'ant-design-vue';

import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveMemberWithdrawalApi,
  getMemberWithdrawalDetailApi,
  getMemberWithdrawalPageApi,
  rejectMemberWithdrawalApi,
} from '#/api';

import { useColumns, useGridFormSchema, WITHDRAW_STATUS_OPTIONS } from './data';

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

const detailData = ref<MemberWithdrawalApi.MemberWithdrawalDetailVo | null>(
  null,
);

function statusLabel(status: string): string {
  const hit = WITHDRAW_STATUS_OPTIONS.find((o) => o.value === status);
  return hit?.label ?? status;
}

function formatAmountLabel(row: MemberWithdrawalApi.MemberWithdrawalPageVo) {
  return `${row.amount} ${row.withdrawCurrency}`;
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<MemberWithdrawalApi.MemberWithdrawalPageVo>) {
  if (code === 'detail' && row.id) {
    onViewDetail(row.id);
    return;
  }
  if (code === 'approve' && row.id) {
    onApprove(row);
    return;
  }
  if (code === 'reject' && row.id) {
    onReject(row);
  }
}

async function onApprove(row: MemberWithdrawalApi.MemberWithdrawalPageVo) {
  if (row.status !== 'pending') {
    message.warning('仅待审核记录可操作');
    return;
  }
  try {
    await approveMemberWithdrawalApi(row.id);
    message.success('审核通过');
    await gridApi.reload();
  } catch {
    message.error('审核失败');
  }
}

const [modal, modalContextHolder] = Modal.useModal();

async function onReject(row: MemberWithdrawalApi.MemberWithdrawalPageVo) {
  if (row.status !== 'pending') {
    message.warning('仅待审核记录可操作');
    return;
  }
  modal.confirm({
    title: '确认拒绝提现吗？',
    content: `拒绝后将退回冻结金额，确认拒绝【${row.memberUsername}】的提现吗？`,
    type: 'warning',
    onOk: async () => {
      try {
        await rejectMemberWithdrawalApi(row.id);
        message.success('已拒绝');
        await gridApi.reload();
      } catch {
        message.error('操作失败');
      }
    },
    onCancel: () => false,
  });
}

async function onViewDetail(id: number) {
  try {
    const detail = await getMemberWithdrawalDetailApi(id);
    detailModalApi.setData(detail).open();
  } catch {
    message.error('提现记录不存在');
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
        detailModalApi.getData<MemberWithdrawalApi.MemberWithdrawalDetailVo>() ??
        null;
    }
    detailData.value = isOpen ? detailData.value : null;
  },
});

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: useGridFormSchema(),
  showCollapseButton: true,
  submitButtonOptions: {
    content: '搜索',
  },
  submitOnChange: false,
  submitOnEnter: false,
};

function buildQueryParams(
  page: { currentPage: number; pageSize: number },
  formValues: Record<string, unknown> | undefined,
): MemberWithdrawalApi.PageMemberWithdrawalParams {
  const { timeRange, ...rest } = formValues ?? {};
  const params: MemberWithdrawalApi.PageMemberWithdrawalParams = {
    current: page.currentPage,
    size: page.pageSize,
    id: asOptionalNumber(rest.id),
    memberUsername: trimString(rest.memberUsername),
    mobile: trimString(rest.mobile),
    walletAddress: trimString(rest.walletAddress),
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
      params.withdrawAtStart = start.format('YYYY-MM-DDTHH:mm:ss');
    if (dayjs.isDayjs(end))
      params.withdrawAtEnd = end.format('YYYY-MM-DDTHH:mm:ss');
  }
  return params;
}

const gridOptions: DeepPartial<
  VxeTableGridOptions<MemberWithdrawalApi.MemberWithdrawalPageVo>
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
        return await getMemberWithdrawalPageApi({
          ...params,
          markRead: true,
        });
      },
    },
  },
};

const [Grid, gridApi] =
  useVbenVxeGrid<MemberWithdrawalApi.MemberWithdrawalPageVo>({
    formOptions,
    gridOptions,
  });
</script>

<template>
  <Page auto-content-height>
    <component :is="modalContextHolder" />
    <Grid table-title="提现记录">
      <template #user_info="{ row }">
        <div class="flex flex-col gap-0.5 text-sm">
          <div class="font-medium">
            {{ row.memberUsername }}
          </div>
          <div class="break-all text-gray-600">
            {{ row.contact ?? '-' }}
          </div>
        </div>
      </template>

      <template #withdraw_info="{ row }">
        <div class="flex flex-col gap-0.5 text-left text-sm text-red-600">
          <div>提现网络 {{ row.withdrawNetwork }}</div>
          <div>提现币种 {{ row.withdrawCurrency }}</div>
          <div class="break-all">提现地址 {{ row.withdrawAddress }}</div>
          <div v-if="row.withdrawHash" class="break-all">
            提现Hash {{ row.withdrawHash }}
          </div>
          <div class="font-medium">提现额 {{ formatAmountLabel(row) }}</div>
        </div>
      </template>

      <template #withdraw_type="{ row }">
        <span class="text-red-600">{{ row.withdrawType }}</span>
      </template>

      <template #withdraw_status="{ row }">
        <span>{{ statusLabel(row.status) }}</span>
      </template>
    </Grid>

    <DetailModal class="w-[640px]" title="提现记录详情">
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
          <div class="text-gray-500">联系方式</div>
          <div class="break-all">
            {{ detailData.contact ?? '-' }}
          </div>
          <div class="text-gray-500">提现网络</div>
          <div class="text-red-600">
            {{ detailData.withdrawNetwork }}
          </div>
          <div class="text-gray-500">提现币种</div>
          <div class="text-red-600">
            {{ detailData.withdrawCurrency }}
          </div>
          <div class="text-gray-500">提现地址</div>
          <div class="col-span-2 break-all text-red-600">
            {{ detailData.withdrawAddress }}
          </div>
          <div class="text-gray-500">提现Hash</div>
          <div class="col-span-2 break-all">
            {{ detailData.withdrawHash ?? '-' }}
          </div>
          <div class="text-gray-500">提现额</div>
          <div class="font-medium text-red-600">
            {{ detailData.amount }} {{ detailData.withdrawCurrency }}
          </div>
          <div class="text-gray-500">提现类型</div>
          <div class="text-red-600">
            {{ detailData.withdrawType }}
          </div>
          <div class="text-gray-500">状态</div>
          <div>{{ statusLabel(detailData.status) }}</div>
          <div class="text-gray-500">提现时间</div>
          <div>
            {{
              detailData.withdrawAt
                ? formatDateTime(detailData.withdrawAt)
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
