import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace NetworkAddressApi {
  export interface NetworkAddressPageVo {
    id: number;
    network: string;
    address: string;
    createAt?: string;
    updateAt?: string;
  }

  export interface NetworkAddressDetailVo {
    id: number;
    network: string;
    address: string;
  }

  export interface SaveNetworkAddressDto {
    network: string;
    address: string;
  }

  export interface UpdateNetworkAddressDto {
    id: number;
    network?: string;
    address?: string;
  }

  export interface PageParams {
    current: number;
    size: number;
    network?: string;
    address?: string;
  }
}

export async function pageNetworkAddresses(
  params: NetworkAddressApi.PageParams,
): Promise<PageResult<NetworkAddressApi.NetworkAddressPageVo>> {
  return requestClient.get<PageResult<NetworkAddressApi.NetworkAddressPageVo>>(
    '/network-addresses',
    { params },
  );
}

export async function getNetworkAddressById(
  id: number | string,
): Promise<NetworkAddressApi.NetworkAddressDetailVo> {
  return requestClient.get<NetworkAddressApi.NetworkAddressDetailVo>(
    `/network-addresses/${id}`,
  );
}

export async function createNetworkAddress(
  data: NetworkAddressApi.SaveNetworkAddressDto,
): Promise<NetworkAddressApi.NetworkAddressDetailVo> {
  return requestClient.post<NetworkAddressApi.NetworkAddressDetailVo>(
    '/network-addresses',
    data,
  );
}

export async function updateNetworkAddress(
  id: number | string,
  data: Omit<NetworkAddressApi.UpdateNetworkAddressDto, 'id'>,
): Promise<NetworkAddressApi.NetworkAddressDetailVo> {
  return requestClient.put<NetworkAddressApi.NetworkAddressDetailVo>(
    `/network-addresses/${id}`,
    {
      ...data,
      id: Number(id),
    },
  );
}

export async function deleteNetworkAddress(id: number | string): Promise<void> {
  return requestClient.delete(`/network-addresses/${id}`);
}

