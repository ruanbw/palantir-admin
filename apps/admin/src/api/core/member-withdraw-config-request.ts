import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export namespace MemberWithdrawConfigRequestApi {
  export interface MemberWithdrawConfigRequestPageVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername?: null | string;
    contact?: null | string;
    applyNetwork: string;
    applyCurrency: string;
    applyAddress: string;
    status: string;
    reviewAt?: null | string;
    createAt?: null | string;
    updateAt?: null | string;
  }

  export interface PageParams {
    current: number;
    size: number;
    memberId?: number;
    keyword?: string;
    agentUsername?: string;
    applyNetwork?: string;
    applyCurrency?: string;
    status?: string;
    createAtStart?: string;
    createAtEnd?: string;
    /** 为 true 时将本页待审核申请标为后台已读 */
    markRead?: boolean;
  }
}

export async function getMemberWithdrawConfigRequestPageApi(
  params: MemberWithdrawConfigRequestApi.PageParams,
) {
  return requestClient.get<
    PageResult<MemberWithdrawConfigRequestApi.MemberWithdrawConfigRequestPageVo>
  >('/member-withdraw-config-requests', { params });
}

export async function approveMemberWithdrawConfigRequestApi(id: number) {
  return requestClient.post(`/member-withdraw-config-requests/${id}/approve`);
}

export async function rejectMemberWithdrawConfigRequestApi(id: number) {
  return requestClient.post(`/member-withdraw-config-requests/${id}/reject`);
}
