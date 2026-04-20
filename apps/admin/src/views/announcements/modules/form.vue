<script lang="ts" setup>
import type { AnnouncementApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';

import { createAnnouncement, updateAnnouncement } from '#/api';

import { useFormSchema } from '../data';

const emits = defineEmits<{
  success: [];
}>();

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
      title: string;
      content: string;
      status: number;
      startAt?: string | null;
      endAt?: string | null;
    }>();

    drawerApi.lock();
    try {
      if (id.value === undefined) {
        await createAnnouncement(values);
      } else {
        await updateAnnouncement(id.value, values);
      }

      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;

    const data = drawerApi.getData<AnnouncementApi.AnnouncementDetailVo>();

    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();

    if (!data) return;

    formApi.setValues({
      title: data.title,
      content: data.content,
      status: data.status,
      startAt: data.startAt ?? undefined,
      endAt: data.endAt ?? undefined,
    });
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增公告' : '编辑公告',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>
