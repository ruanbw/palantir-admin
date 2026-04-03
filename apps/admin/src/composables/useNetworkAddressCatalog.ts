import type { NetworkAddressApi } from '#/api';

import { computed, ref, shallowRef } from 'vue';

import { pageNetworkAddresses } from '#/api';

const PAGE_SIZE = 500;

/** 当前值不在目录内时，插入一条可回显的选项 */
export function mergeOptionForCurrent(
  value: string,
  labelPrefix = '当前',
): null | { label: string; value: string } {
  const v = value.trim();
  if (!v) return null;
  return { label: `${labelPrefix}：${v}`, value: v };
}

export function useNetworkAddressCatalog() {
  const rows = shallowRef<NetworkAddressApi.NetworkAddressPageVo[]>([]);
  const loading = ref(false);
  const loaded = ref(false);

  async function loadCatalog() {
    if (loading.value) return;
    loading.value = true;
    try {
      const all: NetworkAddressApi.NetworkAddressPageVo[] = [];
      let current = 1;
      let total = Infinity;
      while (all.length < total) {
        const res = await pageNetworkAddresses({
          current,
          size: PAGE_SIZE,
        });
        all.push(...res.records);
        total = res.total ?? all.length;
        if (res.records.length < PAGE_SIZE) break;
        current += 1;
      }
      rows.value = all;
      loaded.value = true;
    } finally {
      loading.value = false;
    }
  }

  async function ensureLoaded() {
    if (loaded.value) return;
    await loadCatalog();
  }

  const networkOptions = computed(() => {
    const seen = new Set<string>();
    const opts: { label: string; value: string }[] = [];
    for (const r of rows.value) {
      const n = r.network?.trim();
      if (!n || seen.has(n)) continue;
      seen.add(n);
      opts.push({ label: n, value: n });
    }
    return opts.toSorted((a, b) => a.label.localeCompare(b.label));
  });

  function getAddressOptionsForNetwork(network: string) {
    const n = network.trim();
    const opts: { label: string; value: string }[] = [];
    for (const r of rows.value) {
      if ((r.network?.trim() ?? '') !== n) continue;
      const addr = r.address?.trim() ?? '';
      if (!addr) continue;
      opts.push({
        label: `${addr} (#${r.id})`,
        value: addr,
      });
    }
    return opts;
  }

  function buildNetworkSelectOptions(currentNetwork?: string) {
    const base = [...networkOptions.value];
    const cur = currentNetwork?.trim();
    if (cur && !base.some((o) => o.value === cur)) {
      const merged = mergeOptionForCurrent(cur, '当前网络');
      if (merged) base.unshift(merged);
    }
    return base;
  }

  function buildAddressSelectOptions(network: string, currentAddress?: string) {
    const base = getAddressOptionsForNetwork(network);
    const cur = currentAddress?.trim();
    if (cur && !base.some((o) => o.value === cur)) {
      const merged = mergeOptionForCurrent(cur, '当前地址');
      if (merged) base.unshift(merged);
    }
    return base;
  }

  /** 筛选表单：网络下拉 = 目录去重 + 可选占位「全部」由调用方处理 */
  function buildNetworkFilterOptions() {
    return [...networkOptions.value];
  }

  return {
    rows,
    loading,
    loaded,
    loadCatalog,
    ensureLoaded,
    networkOptions,
    getAddressOptionsForNetwork,
    buildNetworkSelectOptions,
    buildAddressSelectOptions,
    buildNetworkFilterOptions,
  };
}
