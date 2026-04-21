<script lang="ts" setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';

import { Color, TextStyle } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';
import { EditorContent, useEditor } from '@tiptap/vue-3';

const props = withDefaults(
  defineProps<{
    /** 空内容时占位提示（TipTap 空段落 ::before） */
    emptyHint?: string;
    modelValue?: string;
  }>(),
  {
    emptyHint: '请输入内容',
    modelValue: '',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const emptyHintCss = computed(() => `"${props.emptyHint.replace(/"/g, '\\"')}"`);

/** 用于在选区/文档变化时让工具栏 active 状态随 Vue 更新 */
const toolbarRev = ref(0);

/** 预设文字色（hex） */
const PRESET_TEXT_COLORS = [
  '#111827',
  '#dc2626',
  '#ea580c',
  '#ca8a04',
  '#16a34a',
  '#2563eb',
  '#7c3aed',
  '#db2777',
] as const;

function toHexForPicker(color: string | null | undefined): string {
  if (!color) return '#111827';
  const c = color.trim();
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  if (/^#[0-9a-f]{3}$/i.test(c)) return c;
  const rgb = c.match(
    /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i,
  );
  if (rgb) {
    const [r, g, b] = [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
  }
  return '#111827';
}

const editor = useEditor({
  editable: true,
  content: props.modelValue || '',
  editorProps: {
    attributes: {
      class:
        'tiptap-content min-h-[140px] p-3 text-sm leading-6 outline-none focus-visible:ring-1 focus-visible:ring-gray-300',
    },
  },
  extensions: [StarterKit, TextStyle, Color],
  onUpdate: ({ editor: instance }) => {
    emit('update:modelValue', instance.getHTML());
  },
  onTransaction: () => {
    toolbarRev.value++;
  },
});

/** 取色器显示值（依赖 toolbarRev 以随选区更新） */
const pickerHex = computed(() => {
  toolbarRev.value;
  const instance = editor.value;
  if (!instance) return '#111827';
  const { color } = instance.getAttributes('textStyle') as {
    color?: string | null;
  };
  return toHexForPicker(color);
});

/** 编辑器就绪后同步初始 prop 值（useEditor 是异步创建的） */
watch(editor, (instance) => {
  if (!instance) return;
  const value = props.modelValue || '';
  if (instance.getHTML() !== value) {
    instance.commands.setContent(value, { emitUpdate: false });
  }
});

watch(
  () => props.modelValue,
  (value = '') => {
    const instance = editor.value;
    if (!instance) return;
    if (instance.getHTML() !== value) {
      instance.commands.setContent(value, { emitUpdate: false });
    }
  },
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});

function run(
  fn: (e: NonNullable<typeof editor.value>) => boolean | void,
): void {
  const e = editor.value;
  if (!e) return;
  fn(e);
}

function onPickerInput(ev: Event): void {
  const hex = (ev.target as HTMLInputElement).value;
  run((e) => e.chain().focus().setColor(hex).run());
}

function applyPresetColor(hex: string): void {
  run((e) => e.chain().focus().setColor(hex).run());
}
</script>

<template>
  <div
    class="rich-text-editor overflow-hidden rounded-md border border-gray-200 bg-white"
  >
    <template v-if="editor">
      <div
        :key="toolbarRev"
        class="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5"
      >
        <button
          type="button"
          class="inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('bold') }"
          :disabled="!editor.can().chain().focus().toggleBold().run()"
          title="粗体"
          @click="run((e) => e.chain().focus().toggleBold().run())"
        >
          B
        </button>
        <button
          type="button"
          class="inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-xs italic text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('italic') }"
          :disabled="!editor.can().chain().focus().toggleItalic().run()"
          title="斜体"
          @click="run((e) => e.chain().focus().toggleItalic().run())"
        >
          I
        </button>
        <button
          type="button"
          class="inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-xs text-gray-700 line-through hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('strike') }"
          :disabled="!editor.can().chain().focus().toggleStrike().run()"
          title="删除线"
          @click="run((e) => e.chain().focus().toggleStrike().run())"
        >
          S
        </button>
        <span
          class="mx-0.5 h-4 w-px shrink-0 self-center bg-gray-300"
          aria-hidden="true"
        ></span>
        <span
          class="inline-flex h-7 items-center gap-1 rounded px-1 text-xs text-gray-600"
          title="文字颜色"
        >
          <label
            class="inline-flex cursor-pointer items-center gap-1 rounded border border-gray-200 bg-white px-1 py-0.5 hover:bg-gray-100"
          >
            <span class="hidden sm:inline">颜色</span>
            <input
              class="h-5 w-8 cursor-pointer border-0 bg-transparent p-0"
              type="color"
              :value="pickerHex"
              @input="onPickerInput"
            />
          </label>
          <span class="flex items-center gap-0.5" role="group" aria-label="常用颜色">
            <button
              v-for="hex in PRESET_TEXT_COLORS"
              :key="hex"
              type="button"
              class="h-4 w-4 shrink-0 rounded-sm border border-gray-300 ring-offset-1 hover:ring-1 hover:ring-gray-400"
              :style="{ backgroundColor: hex }"
              :title="`设为 ${hex}`"
              @click="applyPresetColor(hex)"
            ></button>
          </span>
          <button
            type="button"
            class="inline-flex h-7 items-center justify-center rounded px-1.5 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            title="清除文字颜色"
            @click="run((e) => e.chain().focus().unsetColor().run())"
          >
            默认色
          </button>
        </span>
        <span
          class="mx-0.5 h-4 w-px shrink-0 self-center bg-gray-300"
          aria-hidden="true"
        ></span>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('heading', { level: 2 }) }"
          :disabled="
            !editor.can().chain().focus().toggleHeading({ level: 2 }).run()
          "
          title="二级标题"
          @click="
            run((e) => e.chain().focus().toggleHeading({ level: 2 }).run())
          "
        >
          H2
        </button>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('heading', { level: 3 }) }"
          :disabled="
            !editor.can().chain().focus().toggleHeading({ level: 3 }).run()
          "
          title="三级标题"
          @click="
            run((e) => e.chain().focus().toggleHeading({ level: 3 }).run())
          "
        >
          H3
        </button>
        <span
          class="mx-0.5 h-4 w-px shrink-0 self-center bg-gray-300"
          aria-hidden="true"
        ></span>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('bulletList') }"
          :disabled="!editor.can().chain().focus().toggleBulletList().run()"
          title="无序列表"
          @click="run((e) => e.chain().focus().toggleBulletList().run())"
        >
          • 列表
        </button>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('orderedList') }"
          :disabled="!editor.can().chain().focus().toggleOrderedList().run()"
          title="有序列表"
          @click="run((e) => e.chain().focus().toggleOrderedList().run())"
        >
          1. 列表
        </button>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :class="{ 'bg-gray-200': editor.isActive('blockquote') }"
          :disabled="!editor.can().chain().focus().toggleBlockquote().run()"
          title="引用"
          @click="run((e) => e.chain().focus().toggleBlockquote().run())"
        >
          引用
        </button>
        <span
          class="mx-0.5 h-4 w-px shrink-0 self-center bg-gray-300"
          aria-hidden="true"
        ></span>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!editor.can().chain().focus().undo().run()"
          title="撤销"
          @click="run((e) => e.chain().focus().undo().run())"
        >
          撤销
        </button>
        <button
          type="button"
          class="inline-flex h-7 items-center justify-center rounded px-2 text-xs text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="!editor.can().chain().focus().redo().run()"
          title="重做"
          @click="run((e) => e.chain().focus().redo().run())"
        >
          重做
        </button>
      </div>
      <EditorContent :editor="editor" />
    </template>
    <div
      v-else
      class="min-h-[140px] rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-400"
    >
      加载编辑器…
    </div>
  </div>
</template>

<style scoped>
:deep(.tiptap-content p.is-editor-empty:first-child::before) {
  color: #9ca3af;
  content: v-bind(emptyHintCss);
  float: left;
  height: 0;
  pointer-events: none;
}
</style>
