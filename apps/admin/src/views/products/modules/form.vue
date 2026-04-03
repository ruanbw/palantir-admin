<script lang="ts" setup>
import type { UploadFile } from 'ant-design-vue';

import type { ProductApi } from '#/api';

import { computed, nextTick, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';

import { useFileUrl } from '#/composables/file';

import { createProduct, updateProduct } from '#/api';

import { useFormSchema } from '../data';
import { message } from 'ant-design-vue';

const emits = defineEmits<{
  success: [];
}>();

const id = ref<number | undefined>();

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema: useFormSchema(),
  showDefaultActions: false,
});

function getPreviewImagePath(fileList: UploadFile[] | undefined): string | undefined {
  const file = fileList?.[0];
  if (!file) return undefined;

  // Ant Design Vue: customRequest.onSuccess(response) 会放到 file.response
  const fromResponse = (file as any)?.response?.path;
  if (fromResponse) return String(fromResponse);

  // 编辑时我们通常用 url 回填
  // 这里做个兼容：如果 url 已经是完整地址，则还原成 key 再提交
  if (file.url) {
    const value = String(file.url);
    const baseUrl = import.meta.env.VITE_GLOB_FILE_URL;
    if (baseUrl && value.startsWith(String(baseUrl))) {
      return value.slice(String(baseUrl).length);
    }
    return value;
  }
  return undefined;
}

function asUploadFileList(previewImage?: string | null): UploadFile[] | undefined {
  if (!previewImage) return undefined;
  return [
    {
      uid: 'preview-image',
      name: 'preview-image',
      status: 'done',
      url: useFileUrl(previewImage),
    } as UploadFile,
  ];
}

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;

    const values = await formApi.getValues<{
      productName: string;
      price: number;
      previewImage?: UploadFile[];
      remark?: string;
    }>();

    const previewImagePath = getPreviewImagePath(values.previewImage);
    if (!previewImagePath) {
      // 理论上会被 rules('required') 拦住，这里兜底提示
      message.error('请上传预览图');
      return;
    }

    drawerApi.lock();
    try {
      if (id.value === undefined) {
        await createProduct({
          productName: values.productName,
          price: values.price,
          previewImage: previewImagePath,
          remark: values.remark,
        });
      } else {
        await updateProduct(id.value, {
          productName: values.productName,
          price: values.price,
          previewImage: previewImagePath,
          remark: values.remark,
        });
      }

      emits('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },

  async onOpenChange(isOpen: boolean) {
    if (!isOpen) return;

    const data = drawerApi.getData<ProductApi.ProductDetailVo>();

    formApi.resetForm();
    id.value = data?.id === undefined ? undefined : data.id;
    await nextTick();

    if (!data) return;

    formApi.setValues({
      productName: data.productName,
      price: data.price ?? undefined,
      remark: data.remark ?? undefined,
      previewImage: asUploadFileList(data.previewImage ?? undefined),
    });
  },
});

const drawerTitle = computed(() =>
  id.value === undefined ? '新增商品' : '编辑商品',
);
</script>

<template>
  <Drawer :title="drawerTitle">
    <Form />
  </Drawer>
</template>

