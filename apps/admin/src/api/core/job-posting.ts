import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace JobPostingApi {
  export interface JobPostingPageVo {
    id: number;
    title: string;
    salary?: null | string;
    content?: null | string;
    createAt?: string;
    updateAt?: string;
  }

  export interface JobPostingDetailVo extends JobPostingPageVo {}

  export interface SaveJobPostingDto {
    title: string;
    salary?: string;
    content?: string;
  }

  export interface UpdateJobPostingDto {
    title?: string;
    salary?: string;
    content?: string;
  }

  export interface PageJobPostingParams {
    current: number;
    size: number;
    title?: string;
  }
}

/**
 * 岗位分页
 */
export async function pageJobPostings(
  params: JobPostingApi.PageJobPostingParams,
): Promise<PageResult<JobPostingApi.JobPostingPageVo>> {
  return requestClient.get<PageResult<JobPostingApi.JobPostingPageVo>>(
    '/job-postings',
    { params },
  );
}

/**
 * 岗位详情
 */
export async function getJobPostingById(
  id: number | string,
): Promise<JobPostingApi.JobPostingDetailVo> {
  return requestClient.get<JobPostingApi.JobPostingDetailVo>(
    `/job-postings/${id}`,
  );
}

/**
 * 创建岗位
 */
export async function createJobPosting(
  data: JobPostingApi.SaveJobPostingDto,
): Promise<JobPostingApi.JobPostingDetailVo> {
  return requestClient.post<JobPostingApi.JobPostingDetailVo>(
    '/job-postings',
    data,
  );
}

/**
 * 更新岗位
 */
export async function updateJobPosting(
  id: number | string,
  data: JobPostingApi.UpdateJobPostingDto,
): Promise<JobPostingApi.JobPostingDetailVo> {
  return requestClient.put<JobPostingApi.JobPostingDetailVo>(
    `/job-postings/${id}`,
    data,
  );
}

/**
 * 删除岗位
 */
export async function deleteJobPosting(id: number | string): Promise<void> {
  return requestClient.delete(`/job-postings/${id}`);
}
