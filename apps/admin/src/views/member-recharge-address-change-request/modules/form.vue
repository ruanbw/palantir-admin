<script lang="ts" setup>
import type { MemberRechargeAddressChangeRequestApi } from '#/api/core/member-recharge-address-change-request';

import { computed, nextTick, ref, watch } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Select } from 'ant-design-vue';

import { updateMemberRechargeAddressChangeRequestApi } from '#/api';
import { useNetworkAddressCatalog } from '#/composables/useNetworkAddressCatalog';

const emits = defineEmits<{ success: [] }>();

const id = ref<number | undefined>();
const adminNetwork = ref('');
const adminAddress = ref('');

const {
  ensureLoaded: ensureNetworkAddressCatalog,
  buildNetworkSelectOptions,
  buildAddressSelectOptions,
} = useNetworkAddressCatalog();

const adminNetworkSelectOptions = computed(() =>
  buildNetworkSelectOptions(adminNetwork.value),
);

const adminAddressSelectOptions = computed(() =>
  buildAddressSelectOptions(adminNetwork.value, adminAddress.value),
);

watch(adminNetwork, (newNet, oldNet) => {
  if (oldNet === '' || oldNet === newNet) return;
  adminAddress.value = '';
});

function filterAntSelectOption(input: string, option?: { label?: unknown }) {
  return String(option?.label ?? '')
    .toLowerCase()
    .includes(input.trim().toLowerCase());
}

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    if (id.value === undefined) return;

    drawerApi.lock();
    try {
      await updateMemberRechargeAddressChangeRequestApi(id.value, {
        adminAddress: adminAddress.value?.trim() || undefined,
        adminNetwork: adminNetwork.value?.trim() || undefined,
      });
      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;
    await ensureNetworkAddressCatalog();
    const data =
      drawerApi.getData<MemberRechargeAddressChangeRequestApi.MemberRechargeAddressChangeRequestPageVo>();
    id.value = data?.id;
    adminNetwork.value = '';
    adminAddress.value = '';
    await nextTick();
    if (data) {
      adminNetwork.value = data.adminNetwork?.trim() ?? '';
      adminAddress.value = data.adminAddress?.trim() ?? '';
    }
  },
});

const drawerTitle = computed(() => '编辑后台信息');
</script>

<template>
  <Drawer :title="drawerTitle">
    <div class="space-y-3 py-1">
      <div>
        <div class="mb-1 text-sm text-gray-600">后台网络</div>
        <Select
          v-model:value="adminNetwork"
          class="w-full"
          placeholder="请选择网络"
          :options="adminNetworkSelectOptions"
          allow-clear
          show-search
          :filter-option="filterAntSelectOption"
        />
      </div>
      <div>
        <div class="mb-1 text-sm text-gray-600">后台地址</div>
        <Select
          v-model:value="adminAddress"
          class="w-full"
          placeholder="请选择地址"
          :options="adminAddressSelectOptions"
          allow-clear
          show-search
          :filter-option="filterAntSelectOption"
        />
      </div>
    </div>
  </Drawer>
</template>
