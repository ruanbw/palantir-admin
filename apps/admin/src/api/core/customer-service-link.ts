import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace CustomerServiceLinkApi {
  export interface CustomerServiceLinkPageVo {
    id: number;
    type: string;
    url: string;
    createAt?: string;
    updateAt?: string;
  }

  export interface CustomerServiceLinkDetailVo {
    id: number;
    type: string;
    url: string;
  }

  export interface SaveCustomerServiceLinkDto {
    type: string;
    url: string;
  }

  export interface UpdateCustomerServiceLinkDto {
    id: number;
    type?: string;
    url?: string;
  }

  export interface PageParams {
    current: number;
    size: number;
    type?: string;
    url?: string;
  }
}

export async function pageCustomerServiceLinks(
  params: CustomerServiceLinkApi.PageParams,
): Promise<PageResult<CustomerServiceLinkApi.CustomerServiceLinkPageVo>> {
  return requestClient.get<
    PageResult<CustomerServiceLinkApi.CustomerServiceLinkPageVo>
  >('/customer-service-links', { params });
}

export async function getCustomerServiceLinkById(
  id: number | string,
): Promise<CustomerServiceLinkApi.CustomerServiceLinkDetailVo> {
  return requestClient.get<CustomerServiceLinkApi.CustomerServiceLinkDetailVo>(
    `/customer-service-links/${id}`,
  );
}

export async function createCustomerServiceLink(
  data: CustomerServiceLinkApi.SaveCustomerServiceLinkDto,
): Promise<CustomerServiceLinkApi.CustomerServiceLinkDetailVo> {
  return requestClient.post<CustomerServiceLinkApi.CustomerServiceLinkDetailVo>(
    '/customer-service-links',
    data,
  );
}

export async function updateCustomerServiceLink(
  id: number | string,
  data: Omit<CustomerServiceLinkApi.UpdateCustomerServiceLinkDto, 'id'>,
): Promise<CustomerServiceLinkApi.CustomerServiceLinkDetailVo> {
  return requestClient.put<CustomerServiceLinkApi.CustomerServiceLinkDetailVo>(
    `/customer-service-links/${id}`,
    {
      ...data,
      id: Number(id),
    },
  );
}

export async function deleteCustomerServiceLink(
  id: number | string,
): Promise<void> {
  return requestClient.delete(`/customer-service-links/${id}`);
}
