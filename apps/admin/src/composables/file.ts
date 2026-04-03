/**
 * 获取文件URL
 * @param key 文件key
 * @returns 完整的文件URL
 */
export function useFileUrl(key: string) {
  return `${import.meta.env.VITE_GLOB_API_URL}${key}`;
}
