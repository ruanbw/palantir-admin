<script lang="ts" setup>
import type { DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { OperationLogApi } from '#/api/core/operation-log';

import { ref } from 'vue';

import dayjs from 'dayjs';

import { Page, useVbenModal } from '@vben/common-ui';
import { formatDateTime } from '@vben/utils';

import { Button, message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getOperationLogDetailApi, getOperationLogPageApi } from '#/api';

import { useColumns, useGridFormSchema } from './data';

const OPERATION_LOG_STATUS = { 0: '失败', 1: '成功' } as const;
const OPERATION_LOG_STATUS_COLOR = { 0: 'error', 1: 'success' } as const;

const detailData = ref<OperationLogApi.OperationLogDetailVo | null>(null);

/** 将 JSON 字符串格式化为可读文本，解析失败则返回原文 */
function formatJsonText(jsonStr: string): string {
  if (!jsonStr?.trim()) return '';
  try {
    const parsed = JSON.parse(jsonStr);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return jsonStr;
  }
}

async function copyJsonText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    message.success('已复制');
  } catch {
    message.error('复制失败');
  }
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<OperationLogApi.OperationLogPageVo>) {
  if (code === 'detail') {
    onViewDetail(row.id);
  }
}

async function onViewDetail(id: number) {
  try {
    const detail = await getOperationLogDetailApi(id);
    detailModalApi.setData(detail).open();
  } catch {
    message.error('操作日志不存在');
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
        detailModalApi.getData<OperationLogApi.OperationLogDetailVo>() ?? null;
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
): OperationLogApi.PageOperationLogParams {
  const { timeRange, ...rest } = formValues ?? {};
  const params: OperationLogApi.PageOperationLogParams = {
    current: page.currentPage,
    size: page.pageSize,
    ...(rest as Omit<
      OperationLogApi.PageOperationLogParams,
      'current' | 'size'
    >),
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
      params.startTime = start.format('YYYY-MM-DDTHH:mm:ss');
    if (dayjs.isDayjs(end)) params.endTime = end.format('YYYY-MM-DDTHH:mm:ss');
  }
  return params;
}

const gridOptions: DeepPartial<
  VxeTableGridOptions<OperationLogApi.OperationLogPageVo>
> = {
  columns: useColumns(onActionClick),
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
        return await getOperationLogPageApi(params);
      },
    },
  },
};

const [Grid] = useVbenVxeGrid<OperationLogApi.OperationLogPageVo>({
  formOptions,
  gridOptions,
});
</script>

<template>
  <Page>
    <Grid />
    <DetailModal class="w-[720px]" title="操作日志详情">
      <div v-if="detailData" class="max-h-[70vh] overflow-y-auto space-y-4">
        <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div class="text-gray-500">用户名</div>
          <div>{{ detailData.username }}</div>
          <div class="text-gray-500">操作模块</div>
          <div>{{ detailData.module }}</div>
          <div class="text-gray-500">操作类型</div>
          <div>{{ detailData.type }}</div>
          <div class="text-gray-500">描述</div>
          <div>{{ detailData.description ?? '-' }}</div>
          <div class="text-gray-500">请求路径</div>
          <div class="break-all">{{ detailData.requestUri }}</div>
          <div class="text-gray-500">请求方式</div>
          <div>{{ detailData.method }}</div>
          <div class="text-gray-500">执行时长(ms)</div>
          <div>{{ detailData.duration }}</div>
          <div class="text-gray-500">客户端IP</div>
          <div>{{ detailData.ip }}</div>
          <div class="text-gray-500">浏览器信息</div>
          <div class="break-all">{{ detailData.userAgent ?? '-' }}</div>
          <div class="text-gray-500">状态</div>
          <div>
            <Tag
              :color="OPERATION_LOG_STATUS_COLOR[detailData.status as 0 | 1]"
            >
              {{ OPERATION_LOG_STATUS[detailData.status as 0 | 1] }}
            </Tag>
          </div>
          <div class="text-gray-500">创建时间</div>
          <div>
            {{
              detailData.createTime
                ? formatDateTime(detailData.createTime)
                : '-'
            }}
          </div>
          <template v-if="detailData.errorMsg">
            <div class="text-gray-500 col-span-1">错误信息</div>
            <div class="col-span-1 text-red-600 break-all">
              {{ detailData.errorMsg }}
            </div>
          </template>
        </div>
        <div v-if="detailData.params" class="space-y-1">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500 font-medium">请求参数</span>
            <Button
              size="small"
              type="link"
              @click="copyJsonText(formatJsonText(detailData.params))"
            >
              复制
            </Button>
          </div>
          <pre
            class="max-h-60 overflow-auto rounded border border-gray-200 bg-gray-50 p-3 text-left text-sm dark:border-gray-700 dark:bg-gray-900"
          ><code>{{ formatJsonText(detailData.params) }}</code></pre>
        </div>
        <div v-if="detailData.result" class="space-y-1">
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500 font-medium">返回结果</span>
            <Button
              size="small"
              type="link"
              @click="copyJsonText(formatJsonText(detailData.result))"
            >
              复制
            </Button>
          </div>
          <pre
            class="max-h-60 overflow-auto rounded border border-gray-200 bg-gray-50 p-3 text-left text-sm dark:border-gray-700 dark:bg-gray-900"
          ><code>{{ formatJsonText(detailData.result) }}</code></pre>
        </div>
      </div>
    </DetailModal>
  </Page>
</template>
