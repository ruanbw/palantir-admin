import { requestClient } from '#/api/request';

export namespace DashboardStatsApi {
  /** 与后端 DashboardStatsVo 对齐 */
  export interface DashboardStatsVo {
    todayNewFormalMemberCount: number;
    productTotalCount: number;
    todayWithdrawalMemberCount: number;
    todayWithdrawalAmount: number | string;
    todayRechargeMemberCount: number;
    todayRechargeAmount: number | string;
  }
}

/**
 * 后台首页统计信息（仪表盘卡片）
 */
export async function getDashboardStatsApi() {
  return requestClient.get<DashboardStatsApi.DashboardStatsVo>('/dashboard-stats');
}

