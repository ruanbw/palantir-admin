import type { PermissionApi } from '#/api/core/permission';

/**
 * 提交前的权限 payload 规范化
 * - 将 `id`（更新场景）与 `parentId` 转为数字（未选父级默认为 0）
 * - 布尔字段保持为 boolean，与接口类型一致
 * - `authority` 统一转为 string[]
 * - 将字符串形式的 `query` 解析为 JSON 对象
 * @param values 原始表单值
 * @param isUpdate 是否编辑场景（编辑会规范化 id）
 * @returns 规范化后的提交对象，符合 Permission 接口
 */
export function normalizePermissionPayload(
  values: PermissionApi.Permission & {
    authority?: Array<number | string>;
    id?: number | string;
    parentId?: null | number | string;
    query?: Record<string, any> | string;
  },
  isUpdate: boolean = false,
): PermissionApi.Permission {
  const payload: PermissionApi.Permission & {
    authority?: Array<number | string>;
    id?: number | string;
    parentId?: null | number | string;
    query?: Record<string, any> | string;
  } = { ...values };

  // 规范化 id
  if (isUpdate && payload.id !== undefined) {
    payload.id = Number(payload.id) as any;
  }

  // 规范化 parentId（未选择父级时后端通常用 0 表示根节点）
  payload.parentId =
    payload.parentId === null || payload.parentId === undefined
      ? 0
      : (Number(payload.parentId) as any);

  // 统一 authority 为 string[]
  if (payload.authority) {
    payload.authority = payload.authority.map(String);
  }

  // 将字符串形式的 query 解析为对象
  if (typeof payload.query === 'string') {
    try {
      payload.query = JSON.parse(payload.query || '{}');
    } catch {
      payload.query = {};
    }
  }

  return payload as PermissionApi.Permission;
}
