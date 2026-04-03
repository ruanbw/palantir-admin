import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace VipLevelApi {
  export interface VipLevelPageVo {
    id: number;
    levelLabel: string;
    remark?: null | string;
    createAt?: string;
    updateAt?: string;
  }

  export interface VipLevelDetailVo {
    id: number;
    levelLabel: string;
    remark?: null | string;
  }

  export interface SaveVipLevelDto {
    levelLabel: string;
    remark?: string;
  }

  export interface UpdateVipLevelDto {
    id: number;
    levelLabel?: string;
    remark?: string;
  }

  export interface PageVipLevelParams {
    current: number;
    size: number;
    levelLabel?: string;
    remark?: string;
  }

  export interface VipLevelOptionVo {
    label: string;
    value: number;
  }
}

/**
 * VIP等级分页列表
 */
export async function pageVipLevels(
  params: VipLevelApi.PageVipLevelParams,
): Promise<PageResult<VipLevelApi.VipLevelPageVo>> {
  return requestClient.get<PageResult<VipLevelApi.VipLevelPageVo>>('/vip-levels', {
    params,
  });
}

/**
 * VIP等级详情
 */
export async function getVipLevelById(
  id: number | string,
): Promise<VipLevelApi.VipLevelDetailVo> {
  return requestClient.get<VipLevelApi.VipLevelDetailVo>(`/vip-levels/${id}`);
}

/**
 * 创建VIP等级
 */
export async function createVipLevel(
  data: VipLevelApi.SaveVipLevelDto,
): Promise<VipLevelApi.VipLevelDetailVo> {
  return requestClient.post<VipLevelApi.VipLevelDetailVo>('/vip-levels', data);
}

/**
 * 更新VIP等级
 */
export async function updateVipLevel(
  id: number | string,
  data: VipLevelApi.UpdateVipLevelDto,
): Promise<VipLevelApi.VipLevelDetailVo> {
  return requestClient.put<VipLevelApi.VipLevelDetailVo>(`/vip-levels/${id}`, {
    ...data,
    id: Number(id),
  });
}

/**
 * 删除VIP等级
 */
export async function deleteVipLevel(id: number | string): Promise<void> {
  return requestClient.delete(`/vip-levels/${id}`);
}

/**
 * VIP等级下拉选项（label/value）
 */
export async function getVipLevelOptions(): Promise<VipLevelApi.VipLevelOptionVo[]> {
  return requestClient.get<VipLevelApi.VipLevelOptionVo[]>('/vip-levels/options');
}

