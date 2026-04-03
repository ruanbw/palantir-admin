<script lang="ts" setup>
import type { VipLevelApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { createVipLevel, updateVipLevel } from '#/api';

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
    const values = await formApi.getValues();
    drawerApi.lock();
    try {
      await (id.value === undefined
        ? createVipLevel({
            levelLabel: values.levelLabel,
            remark: values.remark,
          })
        : updateVipLevel(id.value, {
            id: id.value,
            levelLabel: values.levelLabel,
            remark: values.remark,
          }));
      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;
    const data = drawerApi.getData<VipLevelApi.VipLevelDetailVo>();
    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();
    if (data) formApi.setValues(data);
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增VIP等级' : '编辑VIP等级',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>

