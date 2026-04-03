<script lang="ts" setup>
import type { CustomerServiceLinkApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import {
  createCustomerServiceLink,
  updateCustomerServiceLink,
} from '#/api';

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
      type: string;
      url: string;
    }>();
    drawerApi.lock();
    try {
      await (id.value === undefined
        ? createCustomerServiceLink({
            type: values.type,
            url: values.url,
          })
        : updateCustomerServiceLink(id.value, {
            type: values.type,
            url: values.url,
          }));
      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;
    const data =
      drawerApi.getData<CustomerServiceLinkApi.CustomerServiceLinkPageVo>();
    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();
    if (data) {
      formApi.setValues({
        type: data.type,
        url: data.url,
      });
    }
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增客服链接' : '编辑客服链接',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>
