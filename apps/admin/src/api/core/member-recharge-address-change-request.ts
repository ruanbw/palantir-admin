import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export namespace MemberRechargeAddressChangeRequestApi {
  export interface MemberRechargeAddressChangeRequestPageVo {
    id: number;
    memberId: number;
    agentUsername?: null | string;
    memberUsername?: null | string;
    contact?: null | string;
    applyNetwork: string;
    adminNetwork?: null | string;
    adminAddress?: null | string;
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
    createAtStart?: string;
    createAtEnd?: string;
    /** 为 true 时将本页待填写记录标为后台已读 */
    markRead?: boolean;
  }

  export interface UpdateDto {
    id: number;
    adminNetwork?: string;
    adminAddress?: string;
  }
}

export async function getMemberRechargeAddressChangeRequestPageApi(
  params: MemberRechargeAddressChangeRequestApi.PageParams,
) {
  return requestClient.get<
    PageResult<MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo>
  >('/member-recharge-address-change-requests', { params });
}

export async function updateMemberRechargeAddressChangeRequestApi(
  id: number | string,
  data: Omit<MemberRechargeAddressChangeRequestApi.UpdateDto, 'id'>,
) {
  return requestClient.put<void>(`/member-recharge-address-change-requests/${id}`, {
    ...data,
    id: Number(id),
  });
}
