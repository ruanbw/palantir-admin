<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { MemberRechargeAddressChangeRequestApi } from '#/api/core/member-recharge-address-change-request';

import { onMounted } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';

import { Button } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getMemberRechargeAddressChangeRequestPageApi } from '#/api';
import { useNetworkAddressCatalog } from '#/composables/useNetworkAddressCatalog';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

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
): MemberRechargeAddressChangeRequestApi.PageParams {
  const { timeRange, ...rest } = formValues ?? {};
  const params: MemberRechargeAddressChangeRequestApi.PageParams = {
    current: page.currentPage,
    size: page.pageSize,
    memberId: asOptionalNumber(rest.memberId),
    keyword: trimString(rest.keyword),
    agentUsername: trimString(rest.agentUsername),
    applyNetwork: trimString(rest.applyNetwork),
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
  VxeTableGridOptions<MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo>
> = {
  columns: useColumns(),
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
        return await getMemberRechargeAddressChangeRequestPageApi({
          ...params,
          markRead: true,
        });
      },
    },
  },
};

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] =
  useVbenVxeGrid<MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo>(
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

function onEdit(
  row: MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo,
) {
  formDrawerApi.setData(row).open();
}
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="gridApi.query" />
    <Grid table-title="充值地址变更申请">
      <template #recharge_address_change_operation="{ row }">
        <Button size="small" type="link" @click="onEdit(row)">编辑</Button>
      </template>
    </Grid>
  </Page>
</template>
