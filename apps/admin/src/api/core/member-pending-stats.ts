import { requestClient } from '#/api/request';

export namespace MemberPendingStatsApi {
  /** 与后端 MemberPendingStatsVo 一致 */
  export interface MemberPendingStatsVo {
    pendingWithdrawalCount: number;
    pendingRechargeAddressChangeFillCount: number;
    pendingWithdrawConfigRequestCount: number;
  }
}

/**
 * 会员待办数量（待审提现、待填写充值地址变更）
 */
export async function getMemberPendingStatsApi() {
  return requestClient.get<MemberPendingStatsApi.MemberPendingStatsVo>(
    '/member-pending-stats',
  );
}
