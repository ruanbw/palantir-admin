import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace AnnouncementApi {
  export interface AnnouncementPageVo {
    id: number;
    title: string;
    status: number;
    startAt?: string | null;
    endAt?: string | null;
    createAt?: string;
    updateAt?: string;
  }

  export interface AnnouncementDetailVo {
    id: number;
    title: string;
    content: string;
    status: number;
    startAt?: string | null;
    endAt?: string | null;
    createAt?: string;
    updateAt?: string;
  }

  export interface SaveAnnouncementDto {
    title: string;
    content: string;
    status: number;
    startAt?: string | null;
    endAt?: string | null;
  }

  export interface UpdateAnnouncementDto {
    title?: string;
    content?: string;
    status?: number;
    startAt?: string | null;
    endAt?: string | null;
  }

  export interface PageAnnouncementParams {
    current: number;
    size: number;
    status?: number;
  }
}

export async function pageAnnouncements(
  params: AnnouncementApi.PageAnnouncementParams,
): Promise<PageResult<AnnouncementApi.AnnouncementPageVo>> {
  return requestClient.get<PageResult<AnnouncementApi.AnnouncementPageVo>>(
    '/announcements',
    { params },
  );
}

export async function getAnnouncementById(
  id: number | string,
): Promise<AnnouncementApi.AnnouncementDetailVo> {
  return requestClient.get<AnnouncementApi.AnnouncementDetailVo>(
    `/announcements/${id}`,
  );
}

export async function createAnnouncement(
  data: AnnouncementApi.SaveAnnouncementDto,
): Promise<AnnouncementApi.AnnouncementDetailVo> {
  return requestClient.post<AnnouncementApi.AnnouncementDetailVo>(
    '/announcements',
    data,
  );
}

export async function updateAnnouncement(
  id: number | string,
  data: Omit<AnnouncementApi.UpdateAnnouncementDto, 'id'>,
): Promise<AnnouncementApi.AnnouncementDetailVo> {
  return requestClient.put<AnnouncementApi.AnnouncementDetailVo>(
    `/announcements/${id}`,
    data,
  );
}

export async function deleteAnnouncement(
  id: number | string,
): Promise<void> {
  return requestClient.delete(`/announcements/${id}`);
}
