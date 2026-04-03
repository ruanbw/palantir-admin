import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export namespace MemberRechargeApi {
  /** 充值记录分页 VO */
  export interface MemberRechargePageVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername: string;
    contact?: null | string;
    amount: number | string;
    currency: string;
    rechargeType: string;
    rechargeAt: string;
    createAt?: null | string;
  }

  /** 充值记录详情 VO */
  export interface MemberRechargeDetailVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername: string;
    contact?: null | string;
    amount: number | string;
    currency: string;
    rechargeType: string;
    rechargeAt: string;
    createAt?: null | string;
    updateAt?: null | string;
  }

  /** 分页查询参数 */
  export interface PageMemberRechargeParams {
    current: number;
    size: number;
    memberId?: number;
    keyword?: string;
    agentUsername?: string;
    rechargeType?: string;
    rechargeAtStart?: string;
    rechargeAtEnd?: string;
    minAmount?: number;
    maxAmount?: number;
  }
}

/**
 * 充值记录分页
 */
export async function getMemberRechargePageApi(
  params: MemberRechargeApi.PageMemberRechargeParams,
) {
  return requestClient.get<
    PageResult<MemberRechargeApi.MemberRechargePageVo>
  >('/member-recharges', { params });
}

/**
 * 充值记录详情
 */
export async function getMemberRechargeDetailApi(id: number) {
  return requestClient.get<MemberRechargeApi.MemberRechargeDetailVo>(
    `/member-recharges/${id}`,
  );
}
