import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export namespace MemberWithdrawalApi {
  /** 提现记录分页 VO */
  export interface MemberWithdrawalPageVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername: string;
    contact?: null | string;
    withdrawNetwork: string;
    withdrawCurrency: string;
    withdrawAddress: string;
    withdrawHash?: null | string;
    amount: number | string;
    withdrawType: string;
    status: string;
    withdrawAt: string;
    createAt?: null | string;
  }

  /** 提现记录详情 VO */
  export interface MemberWithdrawalDetailVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername: string;
    contact?: null | string;
    withdrawNetwork: string;
    withdrawCurrency: string;
    withdrawAddress: string;
    withdrawHash?: null | string;
    amount: number | string;
    withdrawType: string;
    status: string;
    withdrawAt: string;
    createAt?: null | string;
    updateAt?: null | string;
  }

  /** 分页查询参数 */
  export interface PageMemberWithdrawalParams {
    current: number;
    size: number;
    id?: number;
    memberUsername?: string;
    mobile?: string;
    walletAddress?: string;
    status?: string;
    withdrawAtStart?: string;
    withdrawAtEnd?: string;
    /** 为 true 时将本页待审核记录标为后台已读 */
    markRead?: boolean;
  }
}

/**
 * 提现记录分页
 */
export async function getMemberWithdrawalPageApi(
  params: MemberWithdrawalApi.PageMemberWithdrawalParams,
) {
  return requestClient.get<
    PageResult<MemberWithdrawalApi.MemberWithdrawalPageVo>
  >('/withdrawals', { params });
}

/**
 * 提现记录详情
 */
export async function getMemberWithdrawalDetailApi(id: number) {
  return requestClient.get<MemberWithdrawalApi.MemberWithdrawalDetailVo>(
    `/withdrawals/${id}`,
  );
}

/**
 * 审核通过提现记录
 */
export async function approveMemberWithdrawalApi(id: number) {
  return requestClient.post(`/withdrawals/${id}/approve`);
}

/**
 * 审核拒绝提现记录
 */
export async function rejectMemberWithdrawalApi(id: number) {
  return requestClient.post(`/withdrawals/${id}/reject`);
}

/**
 * 提款抢单：上班（全局允许会员主动提现）
 */
export async function startWithdrawGrabShiftApi() {
  return requestClient.post<null>('/withdrawals/grab-shift/on');
}

/**
 * 提款抢单：下班（全局禁止主动提现并清空所有会员充值网络与地址）
 * @returns 后端返回的处理条数等业务数据
 */
export async function endWithdrawGrabShiftApi() {
  return requestClient.post<null | number>('/withdrawals/grab-shift/off');
}
