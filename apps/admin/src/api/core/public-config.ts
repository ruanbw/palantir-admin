import { requestClient } from '#/api/request';

export namespace PublicConfigApi {
  export interface PublicConfig {
    /** 充值提示 */
    rechargeHint?: string | null;

    // lv1-lv4
    lv1Task?: number;
    lv2Task?: number;
    lv3Task?: number;
    lv4Task?: number;
    lv1CommissionPercent?: number;
    lv2CommissionPercent?: number;
    lv3CommissionPercent?: number;
    lv4CommissionPercent?: number;
    lv1PurchaseRequired?: number;
    lv2PurchaseRequired?: number;
    lv3PurchaseRequired?: number;
    lv4PurchaseRequired?: number;
    lv1MaxWithdrawAmount?: number;
    lv2MaxWithdrawAmount?: number;
    lv3MaxWithdrawAmount?: number;
    lv4MaxWithdrawAmount?: number;
    lv1SpecialTask?: number;
    lv2SpecialTask?: number;
    lv3SpecialTask?: number;
    lv4SpecialTask?: number;

    // s1-s4
    s1Task?: number;
    s2Task?: number;
    s3Task?: number;
    s4Task?: number;
    s1CommissionPercent?: number;
    s2CommissionPercent?: number;
    s3CommissionPercent?: number;
    s4CommissionPercent?: number;
    s1PurchaseRequired?: number;
    s2PurchaseRequired?: number;
    s3PurchaseRequired?: number;
    s4PurchaseRequired?: number;
    s1MaxWithdrawAmount?: number;
    s2MaxWithdrawAmount?: number;
    s3MaxWithdrawAmount?: number;
    s4MaxWithdrawAmount?: number;
    s1SpecialTask?: number;
    s2SpecialTask?: number;
    s3SpecialTask?: number;
    s4SpecialTask?: number;

    // 通用
    /** 优化最低余额（0或null表示不限制） */
    optimizationMinBalance?: number;
    minWork?: number;
    /** 最低提现金额（USD） */
    minWithdrawAmount?: number;
    /** 每日提现所需完成任务组数，0或空表示不限制 */
    withdrawDailyTaskGroupMin?: number;
    parentRebatePercent?: number;
    /** 注册赠送（数值，与 registerGuide 富文本引导可并存） */
    registerGift?: number;
    registerGuide?: string | null;
    productLowWeightPercent?: number;
    productHighPercent?: number;

    // 弹窗
    popup1Enabled?: boolean;
    popup1Content?: string | null;
    popup2Enabled?: boolean;
    popup2Content?: string | null;
    popup3Enabled?: boolean;
    popup3Content?: string | null;

    // 文档（HTML）
    userAgreement?: string | null;
    faq?: string | null;
    privacyPolicy?: string | null;
    terms?: string | null;
  }
}

export function getPublicConfigApi() {
  return requestClient.get<PublicConfigApi.PublicConfig & Record<string, unknown>>(
    '/public-config',
  );
}

/** 允许带任意扩展键，与 Redis 中已有 JSON 合并保存 */
export function savePublicConfigApi(data: Record<string, unknown>) {
  return requestClient.put<void>('/public-config', data);
}
