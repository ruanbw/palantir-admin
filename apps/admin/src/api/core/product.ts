import type { PageResult } from '#/api/core/types';

import { requestClient } from '#/api/request';

export namespace ProductApi {
  export interface ProductPageVo {
    id: number;
    productName: string;
    price?: null | number;
    previewImage?: null | string;
    remark?: null | string;
    createAt?: string;
    updateAt?: string;
  }

  export interface ProductDetailVo {
    id: number;
    productName: string;
    price?: null | number;
    previewImage?: null | string;
    remark?: null | string;
  }

  export interface SaveProductDto {
    productName: string;
    price: number;
    previewImage: string;
    remark?: string;
  }

  export interface UpdateProductDto {
    id: number;
    productName?: string;
    price?: number;
    previewImage?: string;
    remark?: string;
  }

  export interface PageProductParams {
    current: number;
    size: number;
    productName?: string;
    remark?: string;
  }
}

/**
 * 商品分页列表
 */
export async function pageProducts(
  params: ProductApi.PageProductParams,
): Promise<PageResult<ProductApi.ProductPageVo>> {
  return requestClient.get<PageResult<ProductApi.ProductPageVo>>('/products', {
    params,
  });
}

/**
 * 商品详情
 */
export async function getProductById(
  id: number | string,
): Promise<ProductApi.ProductDetailVo> {
  return requestClient.get<ProductApi.ProductDetailVo>(`/products/${id}`);
}

/**
 * 创建商品
 */
export async function createProduct(
  data: ProductApi.SaveProductDto,
): Promise<ProductApi.ProductDetailVo> {
  return requestClient.post<ProductApi.ProductDetailVo>('/products', data);
}

/**
 * 更新商品
 */
export async function updateProduct(
  id: number | string,
  data: Omit<ProductApi.UpdateProductDto, 'id'>,
): Promise<ProductApi.ProductDetailVo> {
  return requestClient.put<ProductApi.ProductDetailVo>(`/products/${id}`, {
    ...data,
    id: Number(id),
  });
}

/**
 * 删除商品
 */
export async function deleteProduct(id: number | string): Promise<void> {
  return requestClient.delete(`/products/${id}`);
}

