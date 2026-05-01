import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export interface LoginLog {
  /**
   * 登录会员ID（t_member.id）
   */
  memberId: number;

  /**
   * 登录IP
   */
  ip: string;

  /**
   * User-Agent
   */
  userAgent: string;

  /**
   * 创建时间
   */
  createAt: string;
}

export namespace MemberApi {
  /** VIP 等级详情（分页/详情按 vipLevel 回填） */
  export interface VipLevelDetailVo {
    id: number;
    levelLabel?: null | string;
    remark?: null | string;
    /** 公共配置档位键（lv1/lv2/lv3/lv4/s1/s2/s3/s4） */
    tier?: null | string;
  }

  /** 会员分页 VO */
  export interface MemberPageVo {
    id: number;
    username: string;
    mobile?: null | string;
    /** 会员状态：pending 不可登录，normal 可登录 */
    status?: null | string;
    /** 是否禁止会员主动提现 */
    withdrawForbidden?: null | boolean;
    /** 是否禁止会员任务（创建优化） */
    taskForbidden?: null | boolean;
    /** 账号类型（test 测试 / formal 正式） */
    accountKind?: null | string;
    /** 本人推广码 */
    agentCode?: string;
    /** 邀请人推广码 */
    agent?: null | string;
    vipLevel?: null | number;
    /** 与 vipLevel 对应的等级详情（无匹配时为 null） */
    vipLevelDetail?: null | VipLevelDetailVo;
    availableBalance?: null | number;
    frozenAmount?: null | number;
    taskCommission?: null | number;
    downlineCommission?: null | number;
    depositAmount?: null | number;
    numberDeposits?: null | number;
    withdrawalAmount?: null | number;
    numberWithdrawals?: null | number;
    /** 最近签到时间 */
    checkInAt?: null | string;
    /** 最近5个签到时间（倒序） */
    recentCheckInTimes?: null | string[];
    createAt: string;
    updateAt: string;
    loginLog?: LoginLog;
    /** 归属代理（系统用户 ID，t_user.id） */
    agentUserId?: null | number;
    /** 归属代理登录名 */
    agentUsername?: null | string;
    // ---- 任务情况 ----
    /** 信誉值（0-100） */
    reputation?: null | number;
    /** 当前周期已完成任务数 */
    completedTasks?: null | number;
    /** 当前等级对应任务总数（由后端按 PublicConfig 计算） */
    totalTasks?: null | number;
    /** 任务进度百分比字符串，如 "0.00" */
    taskProgressPercent?: null | string;
    // ---- 连单信息 ----
    chain1?: null | string;
    chain1Amount?: null | number;
    chain2?: null | string;
    chain2Amount?: null | number;
    chain3?: null | string;
    chain3Amount?: null | number;
    /** 组合次数 */
    comboCount?: null | number;
    /** 连单版本：new 新版 / old 旧版 / null 未设置 */
    chainVersion?: null | string;
  }

  /** 会员详情 VO */
  export interface MemberDetailVo {
    id: number;
    username: string;
    mobile?: null | string;
    /** 会员状态：pending 不可登录，normal 可登录 */
    status?: null | string;
    /** 是否禁止会员主动提现 */
    withdrawForbidden?: null | boolean;
    /** 是否禁止会员任务（创建优化） */
    taskForbidden?: null | boolean;
    /** 账号类型（test 测试 / formal 正式） */
    accountKind?: null | string;
    /** 充值网络 */
    rechargeNetwork?: null | string;
    /** 充值地址 */
    rechargeAddress?: null | string;
    /** 提现网络 */
    withdrawNetwork?: null | string;
    /** 提现地址 */
    withdrawAddress?: null | string;
    /** 提现币种 */
    withdrawCurrency?: null | string;
    vipLevel?: null | number;
    /** 与 vipLevel 对应的等级详情（接口未返回时为 null/undefined） */
    vipLevelDetail?: null | VipLevelDetailVo;
    availableBalance?: null | number;
    /** 总可用余额（availableBalance + taskCommission） */
    totalAvailableBalance?: null | number;
    frozenAmount?: null | number;
    taskCommission?: null | number;
    downlineCommission?: null | number;
    depositAmount?: null | number;
    numberDeposits?: null | number;
    withdrawalAmount?: null | number;
    numberWithdrawals?: null | number;
    lastLoginAt?: null | string;
    /** 最近签到时间 */
    checkInAt?: null | string;
    ip?: null | string;
    createAt?: string;
    updateAt?: string;
    /** 归属代理（系统用户 ID） */
    agentUserId?: null | number;
    /** 归属代理登录名 */
    agentUsername?: null | string;
    // ---- 任务情况 ----
    reputation?: null | number;
    completedTasks?: null | number;
    totalTasks?: null | number;
    taskProgressPercent?: null | string;
    // ---- 连单信息 ----
    chain1?: null | string;
    chain1Amount?: null | number;
    chain2?: null | string;
    chain2Amount?: null | number;
    chain3?: null | string;
    chain3Amount?: null | number;
    comboCount?: null | number;
    chainVersion?: null | string;
  }

  /** 分页查询参数 */
  export interface PageMemberParams {
    current: number;
    size: number;
    username?: string;
    mobile?: string;
    vipLevel?: number;
    /** IP（模糊） */
    ip?: string;
    /** 上级推广码（inviter agent code） */
    agent?: string;
    /** 本人推广码（agentCode） */
    agentCode?: string;
  }

  /** 创建会员参数 */
  export interface CreateMemberParams {
    username: string;
    password: string;
    /** 交易密码（可选；不传则不设置） */
    tradePassword?: string;
    mobile: string;
    /** 邀请人会员账号（上级会员username，可选） */
    inviterMemberUsername?: string;
    /** 账号类型（test 测试 / formal 正式）；不传则后端默认为正式 */
    accountKind?: string;
  }

  /** 更新会员参数 */
  export interface UpdateMemberParams {
    /** 会员 ID（用于通过 @Valid 校验） */
    id: number;
    password?: string;
    /** 交易密码（可选；不传/空则不重置） */
    tradePassword?: string;
    vipLevel?: number;
    /** 归属代理账号（t_user.username）；传入则更新，不传则不改 */
    agentUsername?: string;
    /** 信誉值（0-100，默认100）；传入则更新，不传则不改 */
    reputation?: number;
    /** 提现网络（传空或null表示清空） */
    withdrawNetwork?: string;
    /** 提现币种（传空或null表示清空） */
    withdrawCurrency?: string;
    /** 提现地址（传空或null表示清空） */
    withdrawAddress?: string;
  }

  /** 后台加扣款：正数充值，负数扣款 */
  export interface BalanceAdjustParams {
    amount: number;
  }

  /** 后台赠送余额：仅正数 */
  export interface GiftBalanceParams {
    amount: number;
  }

  /** 后台设置会员充值地址 */
  export interface SetRechargeAddressParams {
    rechargeNetwork: string;
    rechargeAddress: string;
  }

  /** VIP等级下拉选项 VO（label/value） */
  export interface VipLevelOptionVo {
    label: string;
    value: number;
  }

  /** 后台设置连单参数 */
  export interface SetChainParams {
    chain1?: null | string;
    chain1Amount?: null | number;
    chain2?: null | string;
    chain2Amount?: null | number;
    chain3?: null | string;
    chain3Amount?: null | number;
    /** 连单版本：new 新版 / old 旧版 */
    chainVersion?: null | string;
  }

  /** 修改组合次数参数 */
  export interface UpdateComboCountParams {
    comboCount: number;
  }

  /** 会员上下级关系 VO */
  export interface MemberRelationVo {
    id: number;
    username: string;
    mobile?: null | string;
    /** 会员状态：pending 不可登录，normal 可登录 */
    status?: null | string;
    /** 账号类型（test 测试 / formal 正式） */
    accountKind?: null | string;
    vipLevel?: null | number;
    availableBalance?: null | number;
    /** 总可用余额（availableBalance + taskCommission） */
    totalAvailableBalance?: null | number;
    taskCommission?: null | number;
    downlineCommission?: null | number;
    depositAmount?: null | number;
    withdrawalAmount?: null | number;
    lastLoginAt?: null | string;
    createAt?: null | string;
    /** 归属代理（系统用户 ID） */
    agentUserId?: null | number;
    /** 归属代理登录名 */
    agentUsername?: null | string;
    /** 上级会员 ID */
    parentMemberId?: null | number;
    /** 上级会员账号 */
    parentMemberUsername?: null | string;
    /** 关系类型：parent-上级，self-自己，child-下级 */
    relationType: string;
    /** 关系类型描述 */
    relationTypeDesc?: null | string;
    /** 直接下级数量 */
    directChildrenCount?: null | number;
  }

  /** 会员账变记录 VO（复用后端 OptimizationRecordVo） */
  export interface MemberAccountChangeVo {
    id: number;
    productName: string;
    productPrice?: null | number;
    productImage?: null | string;
    profit?: null | number;
    commissionRate?: null | number;
    status: string;
    statusDesc?: null | string;
    oldBalance?: null | number;
    newBalance?: null | number;
    submitAt?: null | string;
    completeAt?: null | string;
    createAt?: null | string;
  }

  /** 账变记录分页参数 */
  export interface PageMemberAccountChangeParams {
    current: number;
    size: number;
    memberId: number;
  }
}

/**
 * 会员分页列表
 */
export async function getMemberListApi(
  params: MemberApi.PageMemberParams,
): Promise<PageResult<MemberApi.MemberPageVo>> {
  return requestClient.get<PageResult<MemberApi.MemberPageVo>>('/members', {
    params,
  });
}

/**
 * 会员详情
 */
export async function getMemberApi(
  id: number | string,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.get<MemberApi.MemberDetailVo>(`/members/${id}`);
}

/**
 * 创建会员
 */
export async function createMemberApi(
  data: MemberApi.CreateMemberParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>('/members', data);
}

/**
 * 更新会员
 */
export async function updateMemberApi(
  data: MemberApi.UpdateMemberParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.put<MemberApi.MemberDetailVo>(
    `/members/${data.id}`,
    data,
  );
}

/**
 * 后台会员余额加扣款
 */
export async function adjustMemberBalanceApi(
  memberId: number | string,
  data: MemberApi.BalanceAdjustParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/balance-adjust`,
    data,
  );
}

/**
 * 后台赠送会员余额（充值记录类型：后台赠送）
 */
export async function giftMemberBalanceApi(
  memberId: number | string,
  data: MemberApi.GiftBalanceParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/gift-balance`,
    data,
  );
}

/**
 * 后台代会员签到（更新最近签到时间为当前时间）
 */
export async function checkInMemberApi(
  memberId: number | string,
  date?: string,
): Promise<{ code: number; msg: string; data: MemberApi.MemberDetailVo }> {
  if (date) {
    return requestClient.post(
      `/members/${memberId}/check-in`,
      undefined,
      { params: { date }, responseReturn: 'body' },
    );
  }
  return requestClient.post(`/members/${memberId}/check-in`, undefined, {
    responseReturn: 'body',
  });
}

/**
 * 切换允许登录（pending ↔ normal）
 */
export async function toggleMemberLoginAllowedApi(
  memberId: number | string,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/login-allowed/toggle`,
  );
}

/**
 * 切换禁止提现
 */
export async function toggleMemberWithdrawForbiddenApi(
  memberId: number | string,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/withdraw-forbidden/toggle`,
  );
}

/**
 * 后台设置会员充值网络、地址与说明
 */
export async function setMemberRechargeAddressApi(
  memberId: number | string,
  data: MemberApi.SetRechargeAddressParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/recharge-address`,
    data,
  );
}

/**
 * 查询会员账变记录分页
 */
export async function getMemberAccountChangePageApi(
  params: MemberApi.PageMemberAccountChangeParams,
) {
  return requestClient.get<PageResult<MemberApi.MemberAccountChangeVo>>(
    '/member-account-changes',
    { params },
  );
}

/**
 * VIP等级下拉选项（前端维护，不再调用后端接口）
 */
export function getVipLevelOptions(): MemberApi.VipLevelOptionVo[] {
  return [
    { label: 'V1', value: 1 },
    { label: 'V2', value: 2 },
    { label: 'V3', value: 3 },
    { label: 'V4', value: 4 },
  ];
}

/**
 * 后台设置/更新会员连单
 */
export async function setMemberChainApi(
  memberId: number | string,
  data: MemberApi.SetChainParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/chain`,
    data,
  );
}

/**
 * 后台修改会员组合次数
 */
export async function updateMemberComboCountApi(
  memberId: number | string,
  data: MemberApi.UpdateComboCountParams,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.put<MemberApi.MemberDetailVo>(
    `/members/${memberId}/combo-count`,
    data,
  );
}

/**
 * 后台取消会员连单（清空全部槽位、金额、版本及组合次数）
 */
export async function cancelMemberChainApi(
  memberId: number | string,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.delete<MemberApi.MemberDetailVo>(
    `/members/${memberId}/chain`,
  );
}

/**
 * 查询会员上下级关系列表
 */
export async function getMemberRelationsApi(
  memberId: number | string,
): Promise<MemberApi.MemberRelationVo[]> {
  return requestClient.get<MemberApi.MemberRelationVo[]>(
    `/members/${memberId}/relations`,
  );
}

/**
 * 后台重置会员任务进度
 */
export async function resetMemberTaskProgressApi(
  memberId: number | string,
): Promise<void> {
  return requestClient.post<void>(`/members/${memberId}/task-progress/reset`);
}

/**
 * 切换禁止任务
 */
export async function toggleMemberTaskForbiddenApi(
  memberId: number | string,
): Promise<MemberApi.MemberDetailVo> {
  return requestClient.post<MemberApi.MemberDetailVo>(
    `/members/${memberId}/task-forbidden/toggle`,
  );
}
