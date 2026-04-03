import type { MaybeRef } from 'vue';

import type { DictOptionVo } from '#/api';

import { computed, isRef, ref, watch } from 'vue';

import { getDictValueOptions } from '#/api';

export type DictCode = 'country' | 'language' | 'timezone' | string;

const cache = new Map<string, DictOptionVo[]>();

function fetchAndCache(dictCode: string): Promise<DictOptionVo[]> {
  return getDictValueOptions(dictCode).then((data) => {
    cache.set(dictCode, data);
    return data;
  });
}

export function useDictValueOptions(dictCode: MaybeRef<DictCode>) {
  const options = ref<DictOptionVo[]>([]);
  const loading = ref(false);

  const codeRef = isRef(dictCode) ? dictCode : ref(dictCode);

  function apply(code: string) {
    if (!code) {
      options.value = [];
      loading.value = false;
      return;
    }
    if (cache.has(code)) {
      options.value = cache.get(code) ?? [];
      loading.value = false;
      return;
    }
    loading.value = true;
    fetchAndCache(code)
      .then((data) => {
        if (codeRef.value === code) {
          options.value = data;
        }
      })
      .finally(() => {
        if (codeRef.value === code) {
          loading.value = false;
        }
      });
  }

  watch(codeRef, (code) => apply(code), { immediate: true });

  /** value -> label 的映射，便于根据 value 获取 label */
  const valueToLabelMap = computed(() => {
    const map = new Map<string, string>();
    for (const item of options.value) {
      map.set(item.value, item.label);
    }
    return map;
  });

  function getLabel(value: null | string | undefined): string {
    if (value === null || value === undefined || value === '') return '';
    return valueToLabelMap.value.get(value) ?? value;
  }

  async function refresh(): Promise<void> {
    const code = codeRef.value;
    if (!code) return;
    loading.value = true;
    try {
      const data = await fetchAndCache(code);
      if (codeRef.value === code) {
        options.value = data;
      }
    } finally {
      if (codeRef.value === code) {
        loading.value = false;
      }
    }
  }

  return { options, loading, valueToLabelMap, getLabel, refresh };
}
