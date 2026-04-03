<script setup lang="ts">
import type { ColumnsType } from 'ant-design-vue/es/table'

import { computed, h, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { Page } from '@vben/common-ui'
import { Button, Input, Modal, Space, Table, Tag, message } from 'ant-design-vue'

import {
  approveLoginRequestApi,
  getLoginRequestListApi,
  rejectLoginRequestApi,
} from '#/api'

type Row = {
  requestId: string
  username: string
  loginType: 'SYSTEM' | 'AGENT'
  status: 'pending' | 'allowed' | 'denied'
  createdAt?: string
  ip?: string
  userAgent?: string
  message?: string
}

const loading = ref(false)
const rows = ref<Row[]>([])
const keyword = ref('')
const requestIdFilter = ref('')
const route = useRoute()

const rejectModalOpen = ref(false)
const rejectingRow = ref<Row | null>(null)
const rejectReason = ref('')

const columns = computed((): ColumnsType<Row> => [
  { title: '请求ID', dataIndex: 'requestId', key: 'requestId', width: 220 },
  { title: '用户名', dataIndex: 'username', key: 'username', width: 140 },
  {
    title: '类型',
    dataIndex: 'loginType',
    key: 'loginType',
    width: 110,
    customRender: ({ text }) => (text === 'AGENT' ? '代理用户' : '系统用户'),
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 110,
    customRender: ({ text }) => {
      if (text === 'pending') return h(Tag, { color: 'processing' }, () => '待审核')
      if (text === 'allowed') return h(Tag, { color: 'success' }, () => '已允许')
      return h(Tag, { color: 'error' }, () => '已拒绝')
    },
  },
  { title: '发起时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
  { title: 'IP', dataIndex: 'ip', key: 'ip', width: 140 },
  { title: 'UA', dataIndex: 'userAgent', key: 'userAgent', ellipsis: true },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    customRender: ({ record }) => {
      const disabled = record.status !== 'pending'
      return h(
        Space,
        {},
        () => [
          h(
            Button,
            {
              size: 'small',
              type: 'primary',
              disabled,
              onClick: () => onApprove(record),
            },
            () => '允许',
          ),
          h(
            Button,
            {
              size: 'small',
              danger: true,
              disabled,
              onClick: () => openReject(record),
            },
            () => '拒绝',
          ),
        ],
      )
    },
  },
])

async function fetchList() {
  loading.value = true
  try {
    const list = await getLoginRequestListApi({
      requestId: requestIdFilter.value.trim() || undefined,
      status: 'pending',
      loginType: 'AGENT',
      username: keyword.value.trim() || undefined,
    })
    rows.value = (list || []) as Row[]
  } finally {
    loading.value = false
  }
}

watch(
  () => route.query.requestId,
  (rid) => {
    const requestId = typeof rid === 'string' ? rid.trim() : ''
    if (!requestId) return
    requestIdFilter.value = requestId
    fetchList()
  },
  { immediate: true },
)

async function onApprove(row: Row) {
  await approveLoginRequestApi(row.requestId)
  message.success('已允许登录')
  await fetchList()
}

function openReject(row: Row) {
  rejectingRow.value = row
  rejectReason.value = ''
  rejectModalOpen.value = true
}

async function confirmReject() {
  if (!rejectingRow.value) return
  await rejectLoginRequestApi(rejectingRow.value.requestId, rejectReason.value.trim() || undefined)
  message.success('已拒绝登录')
  rejectModalOpen.value = false
  rejectingRow.value = null
  await fetchList()
}

onMounted(() => {
  fetchList()
})
</script>

<template>
  <Page title="代理登录审核">
    <div class="mb-4 flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <Input
          v-model:value="keyword"
          placeholder="按用户名搜索"
          style="width: 240px"
          allow-clear
          @pressEnter="fetchList"
        />
        <Button :loading="loading" @click="fetchList">
          刷新
        </Button>
      </div>
    </div>

    <Table
      :columns="columns"
      :data-source="rows"
      :loading="loading"
      row-key="requestId"
      :scroll="{ x: 1100 }"
      size="middle"
    />

    <Modal
      v-model:open="rejectModalOpen"
      title="拒绝代理登录"
      ok-text="确认拒绝"
      cancel-text="取消"
      @ok="confirmReject"
    >
      <div class="mb-2 text-sm text-foreground/60">
        可选填写拒绝原因（将返回给代理登录页）。
      </div>
      <Input.TextArea v-model:value="rejectReason" :rows="4" placeholder="拒绝原因（可选）" />
    </Modal>
  </Page>
</template>

