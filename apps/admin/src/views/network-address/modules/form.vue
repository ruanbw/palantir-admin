<script lang="ts" setup>
import type { NetworkAddressApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { createNetworkAddress, updateNetworkAddress } from '#/api';

import { useFormSchema } from '../data';

const emits = defineEmits<{ success: [] }>();

const id = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema: useFormSchema(),
  showDefaultActions: false,
});

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;

    const values = await formApi.getValues<{
      network: string;
      address: string;
    }>();

    drawerApi.lock();
    try {
      await (id.value === undefined
        ? createNetworkAddress({
            network: values.network,
            address: values.address,
          })
        : updateNetworkAddress(id.value, {
            network: values.network,
            address: values.address,
          }));
      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;

    const data = drawerApi.getData<NetworkAddressApi.NetworkAddressPageVo>();
    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();

    if (data) {
      formApi.setValues({
        network: data.network,
        address: data.address,
      });
    }
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增网络地址' : '编辑网络地址',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>

