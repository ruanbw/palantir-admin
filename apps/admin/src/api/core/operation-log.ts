import type { PageResult } from './types';

import { requestClient } from '#/api/request';

export namespace OperationLogApi {
  /** 操作日志分页 VO */
  export interface OperationLogPageVo {
    id: number;
    userId: number;
    username: string;
    module: string;
    type: string;
    description: string;
    requestUri: string;
    method: string;
    duration: number;
    ip: string;
    /** 0 失败 1 成功 */
    status: number;
    errorMsg: string;
    createTime: string;
  }

  /** 操作日志详情 VO */
  export interface OperationLogDetailVo {
    id: number;
    userId: number;
    username: string;
    module: string;
    type: string;
    description: string;
    /** 请求参数（JSON） */
    params: string;
    /** 返回结果 */
    result: string;
    duration: number;
    ip: string;
    userAgent: string;
    requestUri: string;
    method: string;
    /** 0 失败 1 成功 */
    status: number;
    errorMsg: string;
    createTime: string;
  }

  /** 分页查询操作日志参数 */
  export interface PageOperationLogParams {
    current: number;
    size: number;
    module?: string;
    type?: string;
    username?: string;
    /** 0 失败 1 成功 */
    status?: number;
    startTime?: string;
    endTime?: string;
  }
}

/**
 * 分页查询操作日志
 */
export async function getOperationLogPageApi(
  params: OperationLogApi.PageOperationLogParams,
) {
  return requestClient.get<
    PageResult<OperationLogApi.OperationLogPageVo>
  >('/operation-logs', { params });
}

/**
 * 获取操作日志详情
 */
export async function getOperationLogDetailApi(id: number) {
  return requestClient.get<OperationLogApi.OperationLogDetailVo>(
    `/operation-logs/${id}`,
  );
}
