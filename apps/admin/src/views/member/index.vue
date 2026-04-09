<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { BasicOption, DeepPartial } from '@vben/types';

import type { VbenFormProps } from '#/adapter/form';
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { MemberApi } from '#/api/core/member';

import { computed, ref, watch } from 'vue';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { useAccess } from '@vben/access';

import {
  Button,
  DatePicker,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Tag,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenForm } from '#/adapter/form';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  adjustMemberBalanceApi,
  cancelMemberChainApi,
  checkInMemberApi,
  createMemberApi,
  endWithdrawGrabShiftApi,
  getMemberApi,
  getMemberListApi,
  getMemberRelationsApi,
  getUserOptionsApi,
  getVipLevelOptions,
  giftMemberBalanceApi,
  setMemberChainApi,
  setMemberRechargeAddressApi,
  setMemberWithdrawAddressApi,
  startWithdrawGrabShiftApi,
  toggleMemberLoginAllowedApi,
  toggleMemberWithdrawForbiddenApi,
  updateMemberApi,
  updateMemberComboCountApi,
} from '#/api';
import { useNetworkAddressCatalog } from '#/composables/useNetworkAddressCatalog';
import { WITHDRAW_CURRENCY_OPTIONS } from '#/constants/withdraw-currency';

import { useColumns } from './data';

const { hasAccessByCodes } = useAccess();

/** 会员账号类型（与后端 MemberAccountKind 取值一致） */
const memberAccountKindOptions = [
  { label: '正式账号', value: 'formal' },
  { label: '测试账号', value: 'test' },
];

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

function mergeAgentUserSelectOptions(
  base: BasicOption[],
  agentUserId?: null | number,
  agentUsername?: null | string,
): BasicOption[] {
  if (agentUserId === null || agentUserId === undefined) return base;
  const idStr = String(agentUserId);
  if (base.some((o) => o.value === idStr)) return base;
  const label =
    typeof agentUsername === 'string' && agentUsername.trim()
      ? agentUsername.trim()
      : `用户#${idStr}`;
  return [...base, { label, value: idStr }];
}

const detailData = ref<MemberApi.MemberDetailVo | null>(null);

// ---- 连单设置 ----
const chainMemberId = ref<null | number>(null);
const chainUsername = ref('');
const chainAvailableBalance = ref<null | number>(null);
const chainTaskProgress = ref('');
// 单号存 number（InputNumber），提交时转 string
const chainForm = ref({
  chain1: null as null | number,
  chain1Amount: null as null | number,
  chain2: null as null | number,
  chain2Amount: null as null | number,
  chain3: null as null | number,
  chain3Amount: null as null | number,
  chainVersion: 'new' as null | string,
});

// ---- 修改组合次数 ----
const comboMemberId = ref<null | number>(null);
const comboUsername = ref('');
const comboCount = ref<number>(0);

const adjustMemberId = ref<null | number>(null);
const adjustUsername = ref('');
const adjustAmount = ref<number | undefined>(undefined);

const giftMemberId = ref<null | number>(null);
const giftUsername = ref('');
const giftAmount = ref<number | undefined>(undefined);

const rechargeMemberId = ref<null | number>(null);
const rechargeUsername = ref('');
const rechargeNetwork = ref('');
const rechargeAddress = ref('');

const withdrawMemberId = ref<null | number>(null);
const withdrawUsername = ref('');
const withdrawNetwork = ref('');
const withdrawCurrency = ref('');
const withdrawAddress = ref('');

const checkInMemberId = ref<null | number>(null);
const checkInUsername = ref('');
const checkInDate = ref<dayjs.Dayjs | undefined>(dayjs());

// ---- 上下级关系 ----
const relationsMemberId = ref<null | number>(null);
const relationsList = ref<MemberApi.MemberRelationVo[]>([]);
const relationsLoading = ref(false);

const {
  ensureLoaded: ensureNetworkAddressCatalog,
  buildNetworkSelectOptions,
  buildAddressSelectOptions,
} = useNetworkAddressCatalog();

const rechargeNetworkSelectOptions = computed(() =>
  buildNetworkSelectOptions(rechargeNetwork.value),
);

const rechargeAddressSelectOptions = computed(() =>
  buildAddressSelectOptions(rechargeNetwork.value, rechargeAddress.value),
);

watch(rechargeNetwork, (newNet, oldNet) => {
  if (oldNet === '' || oldNet === newNet) return;
  rechargeAddress.value = '';
});

const withdrawNetworkSelectOptions = computed(() =>
  buildNetworkSelectOptions(withdrawNetwork.value),
);

const withdrawAddressSelectOptions = computed(() =>
  buildAddressSelectOptions(withdrawNetwork.value, withdrawAddress.value),
);

const withdrawCurrencySelectOptions = computed(
  (): { label: string; value: string }[] => {
    const base = WITHDRAW_CURRENCY_OPTIONS.map((o) => ({ ...o }));
    const cur = withdrawCurrency.value?.trim();
    if (cur && !base.some((o) => o.value === cur)) {
      base.unshift({ label: `当前币种：${cur}`, value: cur });
    }
    return base;
  },
);

watch(withdrawNetwork, (newNet, oldNet) => {
  if (oldNet === '' || oldNet === newNet) return;
  withdrawAddress.value = '';
});

function disabledFutureDate(current?: dayjs.Dayjs) {
  if (!current) return false;
  return current.isAfter(dayjs(), 'day');
}

function filterAntSelectOption(input: string, option?: { label?: unknown }) {
  return String(option?.label ?? '')
    .toLowerCase()
    .includes(input.trim().toLowerCase());
}

const [GiftModal, giftModalApi] = useVbenModal({
  title: '赠送余额',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '确定',
  cancelText: '取消',
  async onConfirm() {
    const id = giftMemberId.value;
    const amount = giftAmount.value;
    if (
      id === null ||
      amount === null ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      message.warning('请输入大于 0 的赠送金额');
      return;
    }
    giftModalApi.lock();
    try {
      await giftMemberBalanceApi(id, { amount: Number(amount) });
      message.success('赠送成功');
      giftModalApi.close();
      await GridApi.reload();
    } finally {
      giftModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      giftMemberId.value = null;
      giftUsername.value = '';
      giftAmount.value = undefined;
    }
  },
});

const [CheckInModal, checkInModalApi] = useVbenModal({
  title: '会员签到',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '确定',
  cancelText: '取消',
  async onConfirm() {
    const id = checkInMemberId.value;
    const d = checkInDate.value;
    if (id === null) {
      message.warning('参数无效');
      return;
    }
    if (!d || !dayjs.isDayjs(d)) {
      message.warning('请选择签到日期');
      return;
    }
    if (d.isAfter(dayjs(), 'day')) {
      message.warning('签到日期不能晚于今天');
      return;
    }
    checkInModalApi.lock();
    try {
      await checkInMemberApi(id, d.format('YYYY-MM-DD'));
      message.success('签到成功');
      checkInModalApi.close();
      await GridApi.reload();
    } finally {
      checkInModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      checkInMemberId.value = null;
      checkInUsername.value = '';
      checkInDate.value = dayjs();
    }
  },
});

const [BalanceModal, balanceModalApi] = useVbenModal({
  title: '后台加扣款',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '确定',
  cancelText: '取消',
  async onConfirm() {
    const id = adjustMemberId.value;
    const amount = adjustAmount.value;
    if (
      id === null ||
      amount === null ||
      amount === undefined ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) === 0
    ) {
      message.warning('请输入有效金额：正数充值、负数扣款，且不能为 0');
      return;
    }
    balanceModalApi.lock();
    try {
      await adjustMemberBalanceApi(id, { amount: Number(amount) });
      message.success('操作成功');
      balanceModalApi.close();
      await GridApi.reload();
    } finally {
      balanceModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      adjustMemberId.value = null;
      adjustUsername.value = '';
      adjustAmount.value = undefined;
    }
  },
});

const [RechargeAddressModal, rechargeAddressModalApi] = useVbenModal({
  title: '设置充值地址',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '保存',
  cancelText: '取消',
  async onConfirm() {
    const id = rechargeMemberId.value;
    const network = trimString(rechargeNetwork.value);
    const address = trimString(rechargeAddress.value);
    if (id === null || !network || !address) {
      message.warning('请填写充值网络与充值地址');
      return;
    }
    rechargeAddressModalApi.lock();
    try {
      const updated = await setMemberRechargeAddressApi(id, {
        rechargeNetwork: network,
        rechargeAddress: address,
      });
      message.success('保存成功');
      rechargeAddressModalApi.close();
      if (detailData.value?.id === id) {
        detailData.value = updated;
      }
      await GridApi.reload();
    } finally {
      rechargeAddressModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      rechargeMemberId.value = null;
      rechargeUsername.value = '';
      rechargeNetwork.value = '';
      rechargeAddress.value = '';
    }
  },
});

const [WithdrawAddressModal, withdrawAddressModalApi] = useVbenModal({
  title: '设置提现地址',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '保存',
  cancelText: '取消',
  async onConfirm() {
    const id = withdrawMemberId.value;
    const wn = trimString(withdrawNetwork.value);
    const wc = trimString(withdrawCurrency.value);
    const wa = trimString(withdrawAddress.value);
    if (id === null || !wn || !wc || !wa) {
      message.warning('请填写提现网络、提现币种与提现地址');
      return;
    }
    withdrawAddressModalApi.lock();
    try {
      const updated = await setMemberWithdrawAddressApi(id, {
        withdrawNetwork: wn,
        withdrawCurrency: wc,
        withdrawAddress: wa,
      });
      message.success('保存成功');
      withdrawAddressModalApi.close();
      if (detailData.value?.id === id) {
        detailData.value = updated;
      }
      await GridApi.reload();
    } finally {
      withdrawAddressModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      withdrawMemberId.value = null;
      withdrawUsername.value = '';
      withdrawNetwork.value = '';
      withdrawCurrency.value = '';
      withdrawAddress.value = '';
    }
  },
});

const [ChainModal, chainModalApi] = useVbenModal({
  title: '会员资料',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '确定',
  cancelText: '取消',
  async onConfirm() {
    const id = chainMemberId.value;
    if (id === null) {
      message.warning('参数无效');
      return;
    }
    chainModalApi.lock();
    try {
      await setMemberChainApi(id, {
        chain1:
          chainForm.value.chain1 == null
            ? null
            : String(chainForm.value.chain1),
        chain1Amount: chainForm.value.chain1Amount ?? null,
        chain2:
          chainForm.value.chain2 == null
            ? null
            : String(chainForm.value.chain2),
        chain2Amount: chainForm.value.chain2Amount ?? null,
        chain3:
          chainForm.value.chain3 == null
            ? null
            : String(chainForm.value.chain3),
        chain3Amount: chainForm.value.chain3Amount ?? null,
        chainVersion: chainForm.value.chainVersion || 'new',
      });
      message.success('设置成功');
      chainModalApi.close();
      await GridApi.reload();
    } finally {
      chainModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      chainMemberId.value = null;
      chainUsername.value = '';
      chainAvailableBalance.value = null;
      chainTaskProgress.value = '';
      chainForm.value = {
        chain1: null,
        chain1Amount: null,
        chain2: null,
        chain2Amount: null,
        chain3: null,
        chain3Amount: null,
        chainVersion: 'new' as null | string,
      };
    }
  },
});

const [ComboCountModal, comboCountModalApi] = useVbenModal({
  title: '修改组合次数',
  showConfirmButton: true,
  showCancelButton: true,
  confirmText: '确定',
  cancelText: '取消',
  async onConfirm() {
    const id = comboMemberId.value;
    if (id === null || comboCount.value < 0) {
      message.warning('参数无效');
      return;
    }
    comboCountModalApi.lock();
    try {
      await updateMemberComboCountApi(id, { comboCount: comboCount.value });
      message.success('更新成功');
      comboCountModalApi.close();
      await GridApi.reload();
    } finally {
      comboCountModalApi.unlock();
    }
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      comboMemberId.value = null;
      comboUsername.value = '';
      comboCount.value = 0;
    }
  },
});

const [DetailModal, detailModalApi] = useVbenModal({
  showConfirmButton: false,
  showCancelButton: true,
  cancelText: '关闭',
  onCancel() {
    detailModalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    detailData.value = isOpen
      ? (detailModalApi.getData<MemberApi.MemberDetailVo>() ?? null)
      : null;
  },
});

async function onViewDetail(id: number) {
  const detail = await getMemberApi(id);
  detailModalApi.setData(detail).open();
}

// ---- 上下级关系弹窗 ----
const [RelationsModal, relationsModalApi] = useVbenModal({
  title: '上下级关系',
  showConfirmButton: false,
  showCancelButton: true,
  cancelText: '关闭',
  onCancel() {
    relationsModalApi.close();
  },
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      relationsMemberId.value = null;
      relationsList.value = [];
    }
  },
});

async function openRelationsModal(id: number, username?: string) {
  relationsMemberId.value = id;
  relationsLoading.value = true;
  relationsModalApi.setState({ title: `上下级关系 - ${username ?? `#${id}`}` });
  relationsModalApi.open();
  try {
    const list = await getMemberRelationsApi(id);
    relationsList.value = list;
  } finally {
    relationsLoading.value = false;
  }
}

function getRelationTypeColor(type: string): string {
  switch (type) {
    case 'parent':
      return 'blue';
    case 'self':
      return 'green';
    case 'child':
      return 'orange';
    default:
      return 'default';
  }
}

function formatRelationType(type: string): string {
  switch (type) {
    case 'parent':
      return '上级';
    case 'self':
      return '自己';
    case 'child':
      return '下级';
    default:
      return type;
  }
}

function formatMemberStatus(status?: null | string) {
  if (status === 'normal') return '正常（可登录）';
  if (status === 'pending') return '待激活（不可登录）';
  return status ?? '-';
}

function formatAccountKind(kind?: null | string) {
  if (kind === 'formal') return '正式账号';
  if (kind === 'test') return '测试账号';
  return kind ?? '-';
}

async function openRechargeAddressEditor(row: MemberApi.MemberPageVo) {
  if (!row.id) return;
  await ensureNetworkAddressCatalog();
  const d = await getMemberApi(row.id);
  rechargeMemberId.value = row.id;
  rechargeUsername.value = d.username ?? row.username ?? '';
  rechargeNetwork.value = d.rechargeNetwork?.trim() ?? '';
  rechargeAddress.value = d.rechargeAddress?.trim() ?? '';
  rechargeAddressModalApi.open();
}

async function openWithdrawAddressEditor(row: MemberApi.MemberPageVo) {
  if (!row.id) return;
  await ensureNetworkAddressCatalog();
  const d = await getMemberApi(row.id);
  withdrawMemberId.value = row.id;
  withdrawUsername.value = d.username ?? row.username ?? '';
  withdrawNetwork.value = d.withdrawNetwork?.trim() ?? '';
  withdrawCurrency.value = d.withdrawCurrency?.trim() ?? '';
  withdrawAddress.value = d.withdrawAddress?.trim() ?? '';
  withdrawAddressModalApi.open();
}

function openComboCountModal(row: MemberApi.MemberPageVo) {
  if (!row.id) return;
  comboMemberId.value = row.id;
  comboUsername.value = row.username ?? `#${row.id}`;
  comboCount.value = row.comboCount ?? 0;
  comboCountModalApi.open();
}

async function onCancelChain(row: MemberApi.MemberPageVo) {
  if (!row.id) return;
  Modal.confirm({
    title: '取消连单',
    content: `确定取消会员「${row.username ?? `#${row.id}`}」的连单吗？将清空全部槽位与组合次数。`,
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      await cancelMemberChainApi(row.id!);
      message.success('已取消连单');
      await GridApi.reload();
    },
  });
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<MemberApi.MemberPageVo>) {
  switch (code) {
    case 'balanceAdjust': {
      if (row.id) {
        adjustMemberId.value = row.id;
        adjustUsername.value = row.username ?? '';
        adjustAmount.value = undefined;
        balanceModalApi.open();
      }
      break;
    }
    case 'checkIn': {
      if (row.id) {
        checkInMemberId.value = row.id;
        checkInUsername.value = row.username ?? `#${row.id}`;
        checkInDate.value = dayjs();
        checkInModalApi.open();
      }
      break;
    }
    case 'detail': {
      if (row.id) onViewDetail(row.id);
      break;
    }
    case 'relations': {
      if (row.id) void openRelationsModal(row.id, row.username ?? undefined);
      break;
    }
    case 'edit': {
      onEditMember(row);
      break;
    }
    case 'forbidTask':
    case 'resetTask': {
      message.info('功能待实现');
      break;
    }
    case 'giftBalance': {
      if (row.id) {
        giftMemberId.value = row.id;
        giftUsername.value = row.username ?? '';
        giftAmount.value = undefined;
        giftModalApi.open();
      }
      break;
    }
    case 'setChain': {
      if (row.id) {
        chainMemberId.value = row.id;
        chainUsername.value = row.username ?? `#${row.id}`;
        chainAvailableBalance.value = row.availableBalance ?? null;
        const pct = row.taskProgressPercent ?? '0.00';
        const completed = row.completedTasks ?? 0;
        const total = row.totalTasks ?? 0;
        chainTaskProgress.value = `${pct}%（${completed}/${total}）`;
        chainForm.value = {
          chain1: row.chain1 ? Number(row.chain1) : null,
          chain1Amount: row.chain1Amount ?? null,
          chain2: row.chain2 ? Number(row.chain2) : null,
          chain2Amount: row.chain2Amount ?? null,
          chain3: row.chain3 ? Number(row.chain3) : null,
          chain3Amount: row.chain3Amount ?? null,
          chainVersion: row.chainVersion ?? 'new',
        };
        chainModalApi.open();
      }
      break;
    }
    case 'setRechargeAddress': {
      void openRechargeAddressEditor(row);
      break;
    }
    case 'setWithdrawAddress': {
      void openWithdrawAddressEditor(row);
      break;
    }
    case 'toggleLoginAllowed': {
      if (row.id) {
        const name = row.username ?? `#${row.id}`;
        const isNormal = row.status === 'normal';
        const actionLabel = isNormal ? '禁止登录' : '允许登录';
        const nextHint = isNormal
          ? '确认后将变为「待激活」，该会员无法登录（已登录会话会被踢下线）。'
          : '确认后将变为「正常」，该会员可以登录。';
        Modal.confirm({
          title: actionLabel,
          content: `确定对会员「${name}」执行「${actionLabel}」？${nextHint}`,
          okText: '确定',
          cancelText: '取消',
          async onOk() {
            await toggleMemberLoginAllowedApi(row.id!);
            message.success('操作成功');
            await GridApi.reload();
          },
        });
      }
      break;
    }
    case 'toggleWithdrawForbidden': {
      if (row.id) {
        const name = row.username ?? `#${row.id}`;
        const forbidden = row.withdrawForbidden;
        const actionLabel = forbidden ? '允许提现' : '禁止提现';
        const nextHint = forbidden
          ? '确认后将允许该会员在前台发起提现。'
          : '确认后将禁止该会员在前台发起提现。';
        Modal.confirm({
          title: actionLabel,
          content: `确定对会员「${name}」执行「${actionLabel}」？${nextHint}`,
          okText: '确定',
          cancelText: '取消',
          async onOk() {
            await toggleMemberWithdrawForbiddenApi(row.id!);
            message.success('操作成功');
            await GridApi.reload();
          },
        });
      }
      break;
    }
    default: {
      break;
    }
  }
}

const formOptions: VbenFormProps = {
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入用户名',
        clearable: true,
      },
      fieldName: 'username',
      label: '用户名',
    },
    // {
    //   component: 'Input',
    //   componentProps: {
    //     placeholder: '请输入手机号',
    //     clearable: true,
    //   },
    //   fieldName: 'mobile',
    //   label: '手机号',
    // },
    // {
    //   component: 'InputNumber',
    //   componentProps: {
    //     placeholder: '请输入',
    //     min: 0,
    //     step: 1,
    //   },
    //   fieldName: 'vipLevel',
    //   label: 'VIP等级',
    // },
  ],
  showCollapseButton: true,
  submitButtonOptions: {
    content: '查询',
  },
  submitOnChange: false,
  submitOnEnter: false,
};

const gridOptions: DeepPartial<VxeTableGridOptions<MemberApi.MemberPageVo>> = {
  columns: useColumns(onActionClick, hasAccessByCodes),
  stripe: true,
  showOverflow: false,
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
        const params: MemberApi.PageMemberParams = {
          current: page.currentPage,
          size: page.pageSize,
          username: trimString(formValues?.username),
          mobile: trimString(formValues?.mobile),
          vipLevel: asOptionalNumber(formValues?.vipLevel),
          agent: trimString(formValues?.agent),
          agentCode: trimString(formValues?.agentCode),
        };

        return await getMemberListApi(params);
      },
    },
  },
};

const [Grid, GridApi] = useVbenVxeGrid<MemberApi.MemberPageVo>({
  formOptions,
  gridOptions,
});

const grabShiftBusy = ref(false);

async function onStartWithdrawGrabShift() {
  grabShiftBusy.value = true;
  try {
    await startWithdrawGrabShiftApi();
    message.success('已上班，会员可申请提现');
    await GridApi.reload();
  } finally {
    grabShiftBusy.value = false;
  }
}

function onEndWithdrawGrabShift() {
  Modal.confirm({
    title: '确认提款抢单下班',
    content:
      '下班后将全局禁止会员主动提现，并清空所有会员的充值网络与充值地址。是否继续？',
    okText: '确定',
    cancelText: '取消',
    async onOk() {
      grabShiftBusy.value = true;
      try {
        const n = await endWithdrawGrabShiftApi();
        message.success(
          typeof n === 'number'
            ? `已下班，已禁止提现并清空会员充值地址（影响 ${n} 条会员记录）`
            : '已下班，已禁止提现并清空会员充值地址',
        );
        await GridApi.reload();
      } finally {
        grabShiftBusy.value = false;
      }
    },
  });
}

const createSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入用户名',
      clearable: true,
    },
    fieldName: 'username',
    label: '用户名',
    rules: 'required',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入密码',
      type: 'password',
      clearable: true,
    },
    fieldName: 'password',
    label: '密码',
    rules: 'required',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入交易密码（可选）',
      type: 'password',
      clearable: true,
    },
    fieldName: 'tradePassword',
    label: '交易密码',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入手机号（可选）',
      clearable: true,
    },
    fieldName: 'mobile',
    label: '手机号',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择账号类型',
      options: memberAccountKindOptions,
    },
    defaultValue: 'formal',
    fieldName: 'accountKind',
    label: '账号类型',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择归属代理（可选）',
      allowClear: true,
      options: [],
      loading: false,
      showSearch: true,
      optionFilterProp: 'label',
    },
    fieldName: 'agentUserId',
    label: '归属代理',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择VIP等级',
      allowClear: true,
      options: [],
      loading: false,
    },
    fieldName: 'vipLevel',
    label: 'VIP等级',
  },
];

const [CreateForm, CreateFormApi] = useVbenForm({
  handleSubmit: onCreate,
  layout: 'vertical',
  schema: createSchema,
  wrapperClass: 'grid-cols-1',
});

const updateSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    componentProps: {
      placeholder: '',
      disabled: true,
    },
    fieldName: 'id',
    label: '会员ID',
    rules: 'required',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '请输入手机号（可选）',
      clearable: true,
    },
    fieldName: 'mobile',
    label: '手机号',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '留空则不重置密码',
      type: 'password',
      clearable: true,
    },
    fieldName: 'password',
    label: '密码',
  },
  {
    component: 'Input',
    componentProps: {
      placeholder: '留空则不重置交易密码',
      type: 'password',
      clearable: true,
    },
    fieldName: 'tradePassword',
    label: '交易密码',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择账号类型',
      options: memberAccountKindOptions,
    },
    fieldName: 'accountKind',
    label: '账号类型',
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择归属代理（可选）',
      allowClear: true,
      options: [],
      loading: false,
      showSearch: true,
      optionFilterProp: 'label',
    },
    fieldName: 'agentUserId',
    label: '归属代理',
  },
  {
    component: 'Select',
    componentProps: {
      placeholder: '请选择VIP等级',
      allowClear: true,
      options: [],
      loading: false,
    },
    fieldName: 'vipLevel',
    label: 'VIP等级',
  },
];

const [UpdateForm, UpdateFormApi] = useVbenForm({
  handleSubmit: onUpdate,
  layout: 'vertical',
  schema: updateSchema,
  wrapperClass: 'grid-cols-1',
});

const vipLevelOptions = ref<BasicOption[]>([]);
const vipLevelLoading = ref(false);

const agentUserOptions = ref<BasicOption[]>([]);
const agentUserLoading = ref(false);

function fetchVipLevelOptions() {
  vipLevelLoading.value = true;
  try {
    const list = getVipLevelOptions();
    vipLevelOptions.value = list.map((item) => ({
      label: item.label,
      value: String(item.value),
    }));
  } finally {
    vipLevelLoading.value = false;
  }
}

async function fetchAgentUserOptions() {
  agentUserLoading.value = true;
  try {
    const list = await getUserOptionsApi();
    agentUserOptions.value = list.map((item) => ({
      label: item.label,
      value: String(item.value),
    }));
  } finally {
    agentUserLoading.value = false;
  }
}

const [CreateDrawer, createDrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    await CreateFormApi.resetForm();
    await Promise.all([fetchVipLevelOptions(), fetchAgentUserOptions()]);

    CreateFormApi.updateSchema([
      {
        fieldName: 'agentUserId',
        componentProps: {
          options: agentUserOptions.value,
          placeholder: '请选择归属代理（可选）',
          allowClear: true,
          loading: agentUserLoading.value,
          showSearch: true,
          optionFilterProp: 'label',
        },
      },
      {
        fieldName: 'vipLevel',
        componentProps: {
          options: vipLevelOptions.value,
          placeholder: '请选择VIP等级',
          allowClear: true,
          loading: vipLevelLoading.value,
        },
      },
    ]);
  },
});

const [UpdateDrawer, updateDrawerApi] = useVbenDrawer({
  showCancelButton: false,
  showConfirmButton: false,
  onOpened: async () => {
    const row = updateDrawerApi.getData<MemberApi.MemberPageVo>();
    await UpdateFormApi.resetForm();
    if (!row?.id) return;

    const res = await getMemberApi(row.id);
    await Promise.all([fetchVipLevelOptions(), fetchAgentUserOptions()]);

    const agentOptions = mergeAgentUserSelectOptions(
      agentUserOptions.value,
      res.agentUserId,
      res.agentUsername,
    );

    UpdateFormApi.updateSchema([
      {
        fieldName: 'agentUserId',
        componentProps: {
          options: agentOptions,
          placeholder: '请选择归属代理（可选）',
          allowClear: true,
          loading: agentUserLoading.value,
          showSearch: true,
          optionFilterProp: 'label',
        },
      },
      {
        fieldName: 'vipLevel',
        componentProps: {
          options: vipLevelOptions.value,
          placeholder: '请选择VIP等级',
          allowClear: true,
          loading: vipLevelLoading.value,
        },
      },
    ]);

    UpdateFormApi.setValues({
      id: res.id,
      mobile: res.mobile ?? undefined,
      password: '',
      tradePassword: '',
      accountKind: res.accountKind === 'test' ? 'test' : 'formal',
      agentUserId:
        res.agentUserId === null || res.agentUserId === undefined
          ? undefined
          : String(res.agentUserId),
      vipLevel:
        res.vipLevel === null || res.vipLevel === undefined
          ? undefined
          : String(res.vipLevel),
      availableBalance: res.availableBalance ?? undefined,
      frozenAmount: res.frozenAmount ?? undefined,
    });
  },
});

const createdrawerApi = createDrawerApi;
const updatedrawerApi = updateDrawerApi;

function onCreateMember() {
  createdrawerApi.open();
}

function onEditMember(row: MemberApi.MemberPageVo) {
  updatedrawerApi.setData(row).open();
}

async function onCreate(values: Record<string, any>) {
  const payload: MemberApi.CreateMemberParams = {
    username: trimString(values.username) as string,
    password: trimString(values.password) as string,
    tradePassword: trimString(values.tradePassword),
    mobile: trimString(values.mobile),
    inviterAgentCode: trimString(values.inviterAgentCode),
    vipLevel: asOptionalNumber(values.vipLevel),
    agentUserId: asOptionalNumber(values.agentUserId),
    accountKind: trimString(values.accountKind),
  };

  await createMemberApi(payload);
  createdrawerApi.close();
  await GridApi.reload();
}

async function onUpdate(values: Record<string, any>) {
  const password = trimString(values.password);
  const tradePassword = trimString(values.tradePassword);

  const payload: MemberApi.UpdateMemberParams = {
    id: Number(values.id),
    mobile: trimString(values.mobile),
    password: password || undefined,
    tradePassword: tradePassword || undefined,
    vipLevel: asOptionalNumber(values.vipLevel),
    agentUserId: asOptionalNumber(values.agentUserId),
    accountKind: trimString(values.accountKind),
  };

  await updateMemberApi(payload);
  updatedrawerApi.close();
  await GridApi.reload();
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Space>
          <Button
            type="primary"
            ghost
            :loading="grabShiftBusy"
            @click="onStartWithdrawGrabShift"
          >
            提款抢单·上班
          </Button>
          <Button
            danger
            :loading="grabShiftBusy"
            @click="onEndWithdrawGrabShift"
          >
            提款抢单·下班
          </Button>
          <Button type="primary" @click="onCreateMember">添加会员</Button>
        </Space>
      </template>
      <template #base_info="{ row }">
        <div
          class="member-kv-cell space-y-1 text-left text-xs/5 text-gray-400"
          :class="{ 'text-red-500': row.accountKind === 'formal' }"
        >
          <div class="flex gap-2">
            <span class="w-16 shrink-0">用户名</span>
            <span class="min-w-0 break-all">{{ row.username }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0">手机号</span>
            <span class="min-w-0 break-all">{{ row.mobile }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0">归属代理</span>
            <span class="min-w-0 break-all">{{ row.agentUsername }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0">VIP</span>
            <span class="min-w-0 break-all">
              <template v-if="row.vipLevelDetail">
                <span>{{ row.vipLevelDetail.levelLabel || '-' }}</span>
                <span v-if="row.vipLevelDetail.remark">
                  （{{ row.vipLevelDetail.remark }}）
                </span>
                <span v-if="row.vipLevel != null" class="ml-0.5 text-[11px]">
                  #{{ row.vipLevel }}
                </span>
              </template>
              <template v-else>
                {{ row.vipLevel ?? '-' }}
              </template>
            </span>
          </div>
        </div>
      </template>

      <template #amount_info="{ row }">
        <div class="member-kv-cell space-y-1 text-left text-xs/5">
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">可用</span>
            <span class="min-w-0 break-all">
              {{ row.availableBalance }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">冻结余额</span>
            <span class="min-w-0 break-all">
              {{ row.frozenAmount }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">任务佣金</span>
            <span class="min-w-0 break-all">
              {{ row.taskCommission }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">下级佣金</span>
            <span class="min-w-0 break-all">
              {{ row.downlineCommission }}
            </span>
          </div>
        </div>
      </template>
      <template #recharge_withdrawal_info="{ row }">
        <div class="member-kv-cell space-y-1 text-left text-xs/5">
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">充值金额</span>
            <span class="min-w-0 break-all">
              {{ row.depositAmount }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">充值次数</span>
            <span class="min-w-0 break-all">
              {{ row.numberDeposits }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">提现金额</span>
            <span class="min-w-0 break-all">
              {{ row.withdrawalAmount }}
            </span>
          </div>
          <div class="flex gap-2">
            <span class="w-16 shrink-0 text-gray-500">提现次数</span>
            <span class="min-w-0 break-all">
              {{ row.numberWithdrawals }}
            </span>
          </div>
        </div>
      </template>

      <template #time_ip_info="{ row }">
        <div class="member-kv-cell space-y-1 text-left text-xs/5">
          <div class="flex gap-2">
            <span class="w-20 shrink-0 text-gray-500">创建时间</span>
            <span class="min-w-0 break-all">{{ row.createAt }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-20 shrink-0 text-gray-500">更新时间</span>
            <span class="min-w-0 break-all">{{ row.updateAt }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-20 shrink-0 text-gray-500">最后登录</span>
            <span class="min-w-0 break-all">{{ row.loginLog?.createAt }}</span>
          </div>
          <div class="flex gap-2">
            <span class="w-20 shrink-0 text-gray-500">登录IP</span>
            <span class="min-w-0 break-all">{{ row.loginLog?.ip }}</span>
          </div>
        </div>
      </template>

      <!-- 任务情况列 -->
      <template #task_info="{ row }">
        <div class="member-kv-cell space-y-0.5 text-left text-xs/5">
          <div class="font-medium text-red-500">
            任务进度{{ row.taskProgressPercent ?? '0.00' }}%
          </div>
          <div class="text-gray-700">
            已完成任务<span class="font-medium">{{
              row.completedTasks ?? 0
            }}</span
            >/{{ row.totalTasks ?? 0 }}
          </div>
          <div class="text-gray-600">信誉值:{{ row.reputation ?? 100 }}</div>
        </div>
      </template>

      <!-- 连单信息列 -->
      <template #chain_info="{ row }">
        <div class="member-kv-cell space-y-1 text-left text-xs/5">
          <!-- 连单槽位展示 -->
          <template v-if="row.chain1">
            <div class="text-gray-700">
              第{{ row.chain1 }}单:卡负数金额{{ row.chain1Amount ?? 0 }}
            </div>
            <div v-if="row.chain2" class="text-gray-700">
              第{{ row.chain2 }}单:卡负数金额{{ row.chain2Amount ?? 0 }}
            </div>
            <div v-if="row.chain3" class="text-gray-700">
              第{{ row.chain3 }}单:卡负数金额{{ row.chain3Amount ?? 0 }}
            </div>
          </template>
          <template v-else>
            <div class="text-gray-400">未设置</div>
          </template>
          <!-- 版本标签 -->
          <div class="text-gray-400">
            （{{ row.chainVersion === 'new' ? '新' : '老' }}）
          </div>
          <!-- 修改组合次数按钮 -->
          <button
            class="mt-0.5 rounded-sm bg-red-400 px-2 py-0.5 text-xs text-white hover:bg-red-500"
            @click.stop="openComboCountModal(row)"
          >
            修改组合次数(当前X{{ row.comboCount ?? 0 }})
          </button>
          <!-- 取消连单（仅有连单时显示） -->
          <button
            v-if="row.chain1"
            class="mt-0.5 rounded-sm bg-blue-400 px-2 py-0.5 text-xs text-white hover:bg-blue-500"
            @click.stop="onCancelChain(row)"
          >
            取消连单
          </button>
        </div>
      </template>
    </Grid>

    <CreateDrawer title="创建会员">
      <CreateForm />
    </CreateDrawer>

    <UpdateDrawer title="编辑会员">
      <UpdateForm />
    </UpdateDrawer>

    <GiftModal class="w-[480px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ giftUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">赠送金额</div>
          <InputNumber
            v-model:value="giftAmount"
            class="w-full"
            :step="0.01"
            placeholder="仅支持正数"
          />
        </div>
        <p class="text-xs text-gray-400">
          增加可用余额，并在充值记录中记为「后台赠送」。
        </p>
      </div>
    </GiftModal>

    <CheckInModal class="w-[480px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ checkInUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">签到日期</div>
          <DatePicker
            v-model:value="checkInDate"
            class="w-full"
            placeholder="请选择签到日期"
            format="YYYY-MM-DD"
            :disabled-date="disabledFutureDate"
          />
        </div>
        <p class="text-xs text-gray-400">
          不允许选择未来日期；提交后将更新该会员的最近签到时间。
        </p>
      </div>
    </CheckInModal>

    <BalanceModal class="w-[480px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ adjustUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">变动金额</div>
          <InputNumber
            v-model:value="adjustAmount"
            class="w-full"
            :step="0.01"
            placeholder="正数充值，负数扣款"
          />
        </div>
        <p class="text-xs text-gray-400">
          正数写入充值管理并增加可用余额；负数写入提现管理并扣减可用余额。
        </p>
      </div>
    </BalanceModal>

    <RechargeAddressModal class="w-[520px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ rechargeUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">充值网络</div>
          <Select
            v-model:value="rechargeNetwork"
            class="w-full"
            placeholder="请先选择网络"
            :options="rechargeNetworkSelectOptions"
            allow-clear
            show-search
            :filter-option="filterAntSelectOption"
          />
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">充值地址</div>
          <Select
            v-model:value="rechargeAddress"
            class="w-full"
            placeholder="请选择地址"
            :options="rechargeAddressSelectOptions"
            allow-clear
            show-search
            :filter-option="filterAntSelectOption"
          />
        </div>
      </div>
    </RechargeAddressModal>

    <WithdrawAddressModal class="w-[520px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ withdrawUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">提现网络</div>
          <Select
            v-model:value="withdrawNetwork"
            class="w-full"
            placeholder="请先选择网络"
            :options="withdrawNetworkSelectOptions"
            allow-clear
            show-search
            :filter-option="filterAntSelectOption"
          />
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">提现币种</div>
          <Select
            v-model:value="withdrawCurrency"
            class="w-full"
            placeholder="请选择币种"
            :options="withdrawCurrencySelectOptions"
            allow-clear
            show-search
            :filter-option="filterAntSelectOption"
          />
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">提现地址</div>
          <Select
            v-model:value="withdrawAddress"
            class="w-full"
            placeholder="请选择地址"
            :options="withdrawAddressSelectOptions"
            allow-clear
            show-search
            :filter-option="filterAntSelectOption"
          />
        </div>
      </div>
    </WithdrawAddressModal>

    <!-- 连单设置弹窗 -->
    <ChainModal class="w-[640px]">
      <div class="space-y-4 py-1">
        <!-- 只读信息行 -->
        <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <div class="mb-1 text-gray-500">会员名称</div>
            <div
              class="rounded-sm border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-600"
            >
              {{ chainUsername || '-' }}
            </div>
          </div>
          <div>
            <div class="mb-1 text-gray-500">账户余额</div>
            <div
              class="rounded-sm border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-600"
            >
              {{ chainAvailableBalance ?? '-' }}
            </div>
          </div>
          <div class="col-span-2">
            <div class="mb-1 text-gray-500">任务进度</div>
            <div
              class="rounded-sm border border-gray-200 bg-gray-50 px-3 py-1.5 text-gray-600"
            >
              {{ chainTaskProgress || '0/0' }}
            </div>
          </div>
        </div>

        <!-- 连单槽位 -->
        <div class="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <div class="mb-1 text-gray-600">连单1</div>
            <InputNumber
              v-model:value="chainForm.chain1"
              :controls="false"
              class="w-full"
              placeholder="单号"
              :precision="0"
              :min="1"
            />
          </div>
          <div>
            <div class="mb-1 text-gray-600">连单1金额</div>
            <InputNumber
              v-model:value="chainForm.chain1Amount"
              :controls="false"
              class="w-full"
              placeholder="卡负数金额"
              :step="0.01"
            />
          </div>
          <div>
            <div class="mb-1 text-gray-600">连单2</div>
            <InputNumber
              v-model:value="chainForm.chain2"
              :controls="false"
              class="w-full"
              placeholder="单号（可选）"
              :precision="0"
              :min="1"
            />
          </div>
          <div>
            <div class="mb-1 text-gray-600">连单2金额</div>
            <InputNumber
              v-model:value="chainForm.chain2Amount"
              :controls="false"
              class="w-full"
              placeholder="卡负数金额"
              :step="0.01"
            />
          </div>
          <div>
            <div class="mb-1 text-gray-600">连单3</div>
            <InputNumber
              v-model:value="chainForm.chain3"
              :controls="false"
              class="w-full"
              placeholder="单号（可选）"
              :precision="0"
              :min="1"
            />
          </div>
          <div>
            <div class="mb-1 text-gray-600">连单3金额</div>
            <InputNumber
              v-model:value="chainForm.chain3Amount"
              :controls="false"
              class="w-full"
              placeholder="卡负数金额"
              :step="0.01"
            />
          </div>
        </div>

        <!-- 版本选择 -->
        <div class="text-sm">
          <div class="mb-1 text-gray-600">连单版本</div>
          <Select
            v-model:value="chainForm.chainVersion"
            class="w-full"
            :options="[
              { label: '新版（新）', value: 'new' },
              { label: '旧版（老）', value: 'old' },
            ]"
          />
        </div>

        <p class="text-center text-sm font-medium text-red-500">
          连单设置表单编辑
        </p>
      </div>
    </ChainModal>

    <!-- 修改组合次数弹窗 -->
    <ComboCountModal class="w-[480px]">
      <div class="space-y-3 py-1">
        <div class="text-sm">
          <span class="text-gray-500">会员：</span>
          <span>{{ comboUsername }}</span>
        </div>
        <div>
          <div class="mb-1 text-sm text-gray-600">组合次数</div>
          <InputNumber
            v-model:value="comboCount"
            class="w-full"
            :min="0"
            :precision="0"
            :controls="false"
            placeholder="请输入组合次数"
          />
        </div>
        <p class="text-xs text-gray-400">
          设置该连单组合要执行或重复的规则次数。
        </p>
      </div>
    </ComboCountModal>

    <DetailModal title="会员详情" class="w-[920px]">
      <div
        v-if="detailData"
        class="max-h-[70vh] space-y-6 overflow-y-auto pr-1"
      >
        <section class="space-y-2">
          <div class="text-sm font-medium text-gray-800">基础信息</div>
          <div
            class="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-sm"
          >
            <div class="text-gray-500">会员ID</div>
            <div>{{ detailData.id }}</div>

            <div class="text-gray-500">用户名</div>
            <div class="break-all">{{ detailData.username }}</div>

            <div class="text-gray-500">手机号</div>
            <div>{{ detailData.mobile ?? '-' }}</div>

            <div class="text-gray-500">登录状态</div>
            <div>{{ formatMemberStatus(detailData.status) }}</div>

            <div class="text-gray-500">前台提现</div>
            <div>
              {{
                detailData.withdrawForbidden === true
                  ? '禁止主动提现'
                  : '允许主动提现'
              }}
            </div>

            <div class="text-gray-500">账号类型</div>
            <div>{{ formatAccountKind(detailData.accountKind) }}</div>

            <div class="text-gray-500">VIP等级</div>
            <div>
              <template v-if="detailData.vipLevelDetail">
                {{ detailData.vipLevelDetail.levelLabel || '-' }}
                <span
                  v-if="detailData.vipLevelDetail.remark"
                  class="text-gray-400"
                >
                  （{{ detailData.vipLevelDetail.remark }}）
                </span>
                <span
                  v-if="detailData.vipLevel != null"
                  class="ml-1 text-xs text-gray-400"
                >
                  ID {{ detailData.vipLevel }}
                </span>
              </template>
              <template v-else>
                {{ detailData.vipLevel ?? '-' }}
              </template>
            </div>

            <div class="text-gray-500">归属代理</div>
            <div class="break-all">
              {{
                detailData.agentUsername ||
                (detailData.agentUserId != null
                  ? `用户ID ${detailData.agentUserId}`
                  : '-')
              }}
            </div>
          </div>
        </section>

        <section class="space-y-2">
          <div class="text-sm font-medium text-gray-800">充值与提现地址</div>
          <div
            class="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-sm"
          >
            <div class="text-gray-500">充值网络</div>
            <div class="break-all">{{ detailData.rechargeNetwork ?? '-' }}</div>

            <div class="text-gray-500">充值地址</div>
            <div class="min-w-0 break-all">
              {{ detailData.rechargeAddress ?? '-' }}
            </div>

            <div class="text-gray-500">提现网络</div>
            <div class="break-all">{{ detailData.withdrawNetwork ?? '-' }}</div>

            <div class="text-gray-500">提现币种</div>
            <div class="break-all">
              {{ detailData.withdrawCurrency ?? '-' }}
            </div>

            <div class="text-gray-500">提现地址</div>
            <div class="min-w-0 break-all">
              {{ detailData.withdrawAddress ?? '-' }}
            </div>
          </div>
        </section>

        <section class="space-y-2">
          <div class="text-sm font-medium text-gray-800">资产与统计</div>
          <div
            class="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-gray-100 pb-4 text-sm"
          >
            <div class="text-gray-500">可用余额</div>
            <div>{{ detailData.availableBalance ?? '-' }}</div>

            <div class="text-gray-500">冻结余额</div>
            <div>{{ detailData.frozenAmount ?? '-' }}</div>

            <div class="text-gray-500">任务佣金</div>
            <div>{{ detailData.taskCommission ?? '-' }}</div>

            <div class="text-gray-500">下级佣金</div>
            <div>{{ detailData.downlineCommission ?? '-' }}</div>

            <div class="text-gray-500">累计充值金额</div>
            <div>{{ detailData.depositAmount ?? '-' }}</div>

            <div class="text-gray-500">充值次数</div>
            <div>{{ detailData.numberDeposits ?? '-' }}</div>

            <div class="text-gray-500">累计提现金额</div>
            <div>{{ detailData.withdrawalAmount ?? '-' }}</div>

            <div class="text-gray-500">提现次数</div>
            <div>{{ detailData.numberWithdrawals ?? '-' }}</div>
          </div>
        </section>

        <section class="space-y-2">
          <div class="text-sm font-medium text-gray-800">时间与其他</div>
          <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div class="text-gray-500">最后登录时间</div>
            <div>{{ detailData.lastLoginAt ?? '-' }}</div>

            <div class="text-gray-500">最近签到时间</div>
            <div>{{ detailData.checkInAt ?? '-' }}</div>

            <div class="text-gray-500">最后登录IP</div>
            <div class="break-all">{{ detailData.ip ?? '-' }}</div>

            <div class="text-gray-500">创建时间</div>
            <div>{{ detailData.createAt ?? '-' }}</div>

            <div class="text-gray-500">更新时间</div>
            <div>{{ detailData.updateAt ?? '-' }}</div>
          </div>
        </section>
      </div>
    </DetailModal>

    <!-- 上下级关系弹窗 -->
    <RelationsModal class="w-[1000px]">
      <div class="p-4">
        <div v-if="relationsLoading" class="flex justify-center py-8">
          <span class="text-gray-500">加载中...</span>
        </div>
        <div v-else-if="relationsList.length === 0" class="py-8 text-center text-gray-500">
          暂无数据
        </div>
        <table v-else class="w-full border-collapse border border-gray-200">
          <thead>
            <tr class="bg-gray-50">
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">关系</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">用户名</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">手机号</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">状态</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">账号类型</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">归属代理</th>
              <th class="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-600">上级</th>
              <th class="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-600">下级数</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in relationsList"
              :key="item.id"
              :class="{ 'bg-green-50': item.relationType === 'self' }"
            >
              <td class="border border-gray-200 px-3 py-2 text-sm">
                <Tag :color="getRelationTypeColor(item.relationType)">
                  {{ formatRelationType(item.relationType) }}
                </Tag>
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm font-medium">
                {{ item.username }}
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm text-gray-600">
                {{ item.mobile ?? '-' }}
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm">
                <Tag :color="item.status === 'normal' ? 'success' : 'warning'">
                  {{ formatMemberStatus(item.status) }}
                </Tag>
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm">
                {{ formatAccountKind(item.accountKind) }}
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm text-gray-600">
                {{ item.agentUsername ?? '-' }}
              </td>
              <td class="border border-gray-200 px-3 py-2 text-sm text-gray-600">
                {{ item.parentMemberUsername ?? '-' }}
              </td>
              <td class="border border-gray-200 px-3 py-2 text-right text-sm">
                <span
                  v-if="item.directChildrenCount && item.directChildrenCount > 0"
                  class="font-medium text-blue-600"
                >
                  {{ item.directChildrenCount }}
                </span>
                <span v-else class="text-gray-400">0</span>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="mt-4 text-xs text-gray-500">
          <div class="flex items-center gap-4">
            <span class="flex items-center gap-1">
              <span class="inline-block h-3 w-3 rounded-full bg-blue-500"></span>
              上级
            </span>
            <span class="flex items-center gap-1">
              <span class="inline-block h-3 w-3 rounded-full bg-green-500"></span>
              自己
            </span>
            <span class="flex items-center gap-1">
              <span class="inline-block h-3 w-3 rounded-full bg-orange-500"></span>
              下级
            </span>
          </div>
        </div>
      </div>
    </RelationsModal>
  </Page>
</template>

<style scoped>
:deep(.vxe-cell) {
  /* 全局配置里 showOverflow=true 会让单元格倾向单行省略，这里在会员页放开换行 */
  white-space: normal;
  height: auto;
}
</style>
