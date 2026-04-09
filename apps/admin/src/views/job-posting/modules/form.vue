<script lang="ts" setup>
import type { JobPostingApi } from '#/api/core/job-posting';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { createJobPosting, updateJobPosting } from '#/api/core/job-posting';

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
      title: string;
      salary?: string;
      content?: string;
    }>();

    drawerApi.lock();
    try {
      const title = values.title.trim();
      const salary = values.salary?.trim();
      const content = values.content?.trim();

      await (id.value === undefined
        ? createJobPosting({
            title,
            ...(salary ? { salary } : {}),
            ...(content ? { content } : {}),
          })
        : updateJobPosting(id.value, {
            title,
            salary: salary ?? '',
            content: content ?? '',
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
      drawerApi.getData<Partial<JobPostingApi.JobPostingDetailVo>>();

    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();

    if (!data || data.id === undefined) return;

    formApi.setValues({
      title: data.title,
      salary: data.salary ?? undefined,
      content: data.content ?? '',
    });
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增岗位' : '编辑岗位',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>
