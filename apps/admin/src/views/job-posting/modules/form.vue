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
      contactEmail?: string;
      department?: string;
      description: string;
      employmentType: JobPostingApi.EmploymentType;
      headcount?: number;
      location?: string;
      salaryRange?: string;
      sortOrder?: number;
      status: JobPostingApi.JobPostingStatus;
      title: string;
    }>();

    drawerApi.lock();
    try {
      const department = values.department?.trim();
      const location = values.location?.trim();
      const salaryRange = values.salaryRange?.trim();
      const contactEmail = values.contactEmail?.trim();
      const headcount = values.headcount ?? 1;
      const sortOrder = values.sortOrder ?? 0;
      const title = values.title.trim();
      const description = values.description.trim();

      await (id.value === undefined
        ? createJobPosting({
            title,
            employmentType: values.employmentType,
            headcount,
            description,
            sortOrder,
            status: values.status,
            ...(department ? { department } : {}),
            ...(location ? { location } : {}),
            ...(salaryRange ? { salaryRange } : {}),
            ...(contactEmail ? { contactEmail } : {}),
          })
        : updateJobPosting(id.value, {
            title,
            department: department ?? '',
            location: location ?? '',
            employmentType: values.employmentType,
            salaryRange: salaryRange ?? '',
            headcount,
            description,
            sortOrder,
            status: values.status,
            contactEmail: contactEmail ?? '',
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
      department: data.department ?? undefined,
      location: data.location ?? undefined,
      employmentType: data.employmentType,
      salaryRange: data.salaryRange ?? undefined,
      headcount: data.headcount ?? 1,
      description: data.description ?? '',
      sortOrder: data.sortOrder ?? 0,
      status: data.status ?? 'DRAFT',
      contactEmail: data.contactEmail ?? undefined,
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
