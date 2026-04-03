<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  InputNumber,
  Modal,
  message,
  Row,
  Space,
  Spin,
  Switch,
} from 'ant-design-vue';

import { getPublicConfigApi, savePublicConfigApi } from '#/api';
import RechargeNoteEditor from '#/components/RechargeNoteEditor.vue';

/** 富文本是否无任何可见文字（空则存 null） */
function isBlankRichText(html: string): boolean {
  if (!html?.trim()) return true;
  if (typeof document === 'undefined') {
    return !html.replaceAll(/<[^>]+>/g, '').trim();
  }
  const el = document.createElement('div');
  el.innerHTML = html;
  return !(el.textContent || '').trim();
}

const loading = ref(false);
const saving = ref(false);

/** 服务端完整对象（合并保存，避免覆盖未在表单中出现的字段） */
const serverPayload = ref<Record<string, unknown>>({});

const lvLevels = [1, 2, 3, 4] as const;
const sLevels = [1, 2, 3, 4] as const;

type RichFieldKey =
  | 'rechargeHint'
  | 'registerGuide'
  | 'popup1Content'
  | 'popup2Content'
  | 'popup3Content'
  | 'userAgreement'
  | 'faq'
  | 'privacyPolicy'
  | 'terms';

const richEditorOpen = ref(false);
const richEditorTitle = ref('');
const richEditorField = ref<RichFieldKey | null>(null);
const richEditorValue = ref('');

function openRichEditor(title: string, field: RichFieldKey, emptyHint?: string) {
  richEditorTitle.value = title;
  richEditorField.value = field;
  richEditorValue.value = String(form[field] ?? '');
  richEditorOpen.value = true;
  currentEmptyHint.value = emptyHint || '请输入内容';
}

const currentEmptyHint = ref('请输入内容');

function confirmRichEditor() {
  if (!richEditorField.value) return;
  form[richEditorField.value] = richEditorValue.value;
  richEditorOpen.value = false;
  richEditorField.value = null;
}

function cancelRichEditor() {
  richEditorOpen.value = false;
  richEditorField.value = null;
}

function toLong(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function toBool(value: unknown): boolean {
  if (value === true) return true;
  if (value === false) return false;
  if (value === 1 || value === '1') return true;
  if (value === 0 || value === '0') return false;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true') return true;
    if (v === 'false') return false;
  }
  return false;
}

function toHtml(value: unknown): string {
  return value === undefined || value === null ? '' : String(value);
}

const form = reactive<Record<string, any>>({
  rechargeHint: '',

  // lv1-lv4
  lv1Task: 0,
  lv2Task: 0,
  lv3Task: 0,
  lv4Task: 0,
  lv1CommissionPercent: 0,
  lv2CommissionPercent: 0,
  lv3CommissionPercent: 0,
  lv4CommissionPercent: 0,
  lv1PurchaseRequired: 0,
  lv2PurchaseRequired: 0,
  lv3PurchaseRequired: 0,
  lv4PurchaseRequired: 0,
  lv1TaskMax: 0,
  lv2TaskMax: 0,
  lv3TaskMax: 0,
  lv4TaskMax: 0,
  lv1SpecialTask: 0,
  lv2SpecialTask: 0,
  lv3SpecialTask: 0,
  lv4SpecialTask: 0,

  // s1-s4
  s1Task: 0,
  s2Task: 0,
  s3Task: 0,
  s4Task: 0,
  s1CommissionPercent: 0,
  s2CommissionPercent: 0,
  s3CommissionPercent: 0,
  s4CommissionPercent: 0,
  s1PurchaseRequired: 0,
  s2PurchaseRequired: 0,
  s3PurchaseRequired: 0,
  s4PurchaseRequired: 0,
  s1TaskMax: 0,
  s2TaskMax: 0,
  s3TaskMax: 0,
  s4TaskMax: 0,
  s1SpecialTask: 0,
  s2SpecialTask: 0,
  s3SpecialTask: 0,
  s4SpecialTask: 0,

  // 通用
  minWork: 0,
  minDeposit: 0,
  parentRebatePercent: 0,
  registerGuide: '',
  productLowWeightPercent: 0,
  productHighPercent: 0,

  // 弹窗
  popup1Enabled: false,
  popup1Content: '',
  popup2Enabled: false,
  popup2Content: '',
  popup3Enabled: false,
  popup3Content: '',

  // 文档
  userAgreement: '',
  faq: '',
  privacyPolicy: '',
  terms: '',
});

function applyServerToForm(data: Record<string, unknown>) {
  form.rechargeHint = toHtml(data.rechargeHint);

  for (const n of lvLevels) {
    form[`lv${n}Task`] = toLong(data[`lv${n}Task`]);
    form[`lv${n}CommissionPercent`] = toLong(data[`lv${n}CommissionPercent`]);
    form[`lv${n}PurchaseRequired`] = toLong(data[`lv${n}PurchaseRequired`]);
    form[`lv${n}TaskMax`] = toLong(data[`lv${n}TaskMax`]);
    form[`lv${n}SpecialTask`] = toLong(data[`lv${n}SpecialTask`]);
  }

  for (const n of sLevels) {
    form[`s${n}Task`] = toLong(data[`s${n}Task`]);
    form[`s${n}CommissionPercent`] = toLong(data[`s${n}CommissionPercent`]);
    form[`s${n}PurchaseRequired`] = toLong(data[`s${n}PurchaseRequired`]);
    form[`s${n}TaskMax`] = toLong(data[`s${n}TaskMax`]);
    form[`s${n}SpecialTask`] = toLong(data[`s${n}SpecialTask`]);
  }

  form.minWork = toLong(data.minWork);
  form.minDeposit = toLong(data.minDeposit);
  form.parentRebatePercent = toLong(data.parentRebatePercent);
  form.registerGuide = toHtml(data.registerGuide);
  form.productLowWeightPercent = toLong(data.productLowWeightPercent);
  form.productHighPercent = toLong(data.productHighPercent);

  form.popup1Enabled = toBool(data.popup1Enabled);
  form.popup1Content = toHtml(data.popup1Content);
  form.popup2Enabled = toBool(data.popup2Enabled);
  form.popup2Content = toHtml(data.popup2Content);
  form.popup3Enabled = toBool(data.popup3Enabled);
  form.popup3Content = toHtml(data.popup3Content);

  form.userAgreement = toHtml(data.userAgreement);
  form.faq = toHtml(data.faq);
  form.privacyPolicy = toHtml(data.privacyPolicy);
  form.terms = toHtml(data.terms);
}

async function load(options?: { notify?: boolean }) {
  loading.value = true;
  try {
    const data = await getPublicConfigApi();
    const raw =
      data && typeof data === 'object' && !Array.isArray(data)
        ? { ...(data as Record<string, unknown>) }
        : {};
    serverPayload.value = raw;
    applyServerToForm(raw);
    if (options?.notify) {
      message.success('已获取最新配置');
    }
  } finally {
    loading.value = false;
  }
}

async function save() {
  saving.value = true;
  try {
    const htmlOrNull = (html: string) => (isBlankRichText(html) ? null : html);
    const payload: Record<string, unknown> = {
      ...serverPayload.value,
      rechargeHint: htmlOrNull(form.rechargeHint),
    };

    for (const n of lvLevels) {
      payload[`lv${n}Task`] = toLong(form[`lv${n}Task`]);
      payload[`lv${n}CommissionPercent`] = toLong(form[`lv${n}CommissionPercent`]);
      payload[`lv${n}PurchaseRequired`] = toLong(form[`lv${n}PurchaseRequired`]);
      payload[`lv${n}TaskMax`] = toLong(form[`lv${n}TaskMax`]);
      payload[`lv${n}SpecialTask`] = toLong(form[`lv${n}SpecialTask`]);
    }

    for (const n of sLevels) {
      payload[`s${n}Task`] = toLong(form[`s${n}Task`]);
      payload[`s${n}CommissionPercent`] = toLong(form[`s${n}CommissionPercent`]);
      payload[`s${n}PurchaseRequired`] = toLong(form[`s${n}PurchaseRequired`]);
      payload[`s${n}TaskMax`] = toLong(form[`s${n}TaskMax`]);
      payload[`s${n}SpecialTask`] = toLong(form[`s${n}SpecialTask`]);
    }

    payload.minWork = toLong(form.minWork);
    payload.minDeposit = toLong(form.minDeposit);
    payload.parentRebatePercent = toLong(form.parentRebatePercent);
    payload.registerGuide = htmlOrNull(form.registerGuide);
    payload.productLowWeightPercent = toLong(form.productLowWeightPercent);
    payload.productHighPercent = toLong(form.productHighPercent);

    payload.popup1Enabled = !!form.popup1Enabled;
    payload.popup1Content = htmlOrNull(form.popup1Content);
    payload.popup2Enabled = !!form.popup2Enabled;
    payload.popup2Content = htmlOrNull(form.popup2Content);
    payload.popup3Enabled = !!form.popup3Enabled;
    payload.popup3Content = htmlOrNull(form.popup3Content);

    payload.userAgreement = htmlOrNull(form.userAgreement);
    payload.faq = htmlOrNull(form.faq);
    payload.privacyPolicy = htmlOrNull(form.privacyPolicy);
    payload.terms = htmlOrNull(form.terms);

    await savePublicConfigApi(payload);
    serverPayload.value = { ...payload };
    applyServerToForm(serverPayload.value);
    message.success('保存成功');
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  load({ notify: false });
});
</script>

<template>
  <Page
    description="公共配置写入 Redis，会员端可按需读取（例如充值提示）。"
    title="公共配置"
  >
    <Card>
      <Spin :spinning="loading">
        <Form
          :model="form"
          layout="horizontal"
          label-align="left"
          :label-col="{ style: { width: '110px' } }"
          :wrapper-col="{ style: { flex: 1 } }"
        >
          <Divider orientation="left">等级配置</Divider>

          <div class="pc-grid-block">
            <div class="pc-grid-title">LV</div>
            <Row :gutter="16">
              <template v-for="n in lvLevels" :key="`lv-task-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`lv${n}任务总数`">
                    <InputNumber v-model:value="form[`lv${n}Task`]" :min="0" class="w-full" />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in lvLevels" :key="`lv-comm-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`lv${n}佣金比例`">
                    <InputNumber
                      v-model:value="form[`lv${n}CommissionPercent`]"
                      :min="0"
                      :max="100"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in lvLevels" :key="`lv-buy-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`lv${n}购买制`">
                    <InputNumber
                      v-model:value="form[`lv${n}PurchaseRequired`]"
                      :min="0"
                      :max="1"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in lvLevels" :key="`lv-max-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`lv${n}最高`">
                    <InputNumber v-model:value="form[`lv${n}TaskMax`]" :min="0" class="w-full" />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in lvLevels" :key="`lv-special-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`lv${n}特殊任务`">
                    <InputNumber
                      v-model:value="form[`lv${n}SpecialTask`]"
                      :min="0"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
          </div>

          <div class="pc-grid-block">
            <div class="pc-grid-title">S</div>
            <Row :gutter="16">
              <template v-for="n in sLevels" :key="`s-task-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`s${n}任务总数`">
                    <InputNumber v-model:value="form[`s${n}Task`]" :min="0" class="w-full" />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in sLevels" :key="`s-comm-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`s${n}佣金比例`">
                    <InputNumber
                      v-model:value="form[`s${n}CommissionPercent`]"
                      :min="0"
                      :max="100"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in sLevels" :key="`s-buy-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`s${n}购买制`">
                    <InputNumber
                      v-model:value="form[`s${n}PurchaseRequired`]"
                      :min="0"
                      :max="1"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in sLevels" :key="`s-max-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`s${n}最高`">
                    <InputNumber v-model:value="form[`s${n}TaskMax`]" :min="0" class="w-full" />
                  </Form.Item>
                </Col>
              </template>
            </Row>
            <Row :gutter="16">
              <template v-for="n in sLevels" :key="`s-special-${n}`">
                <Col :xs="24" :md="12" :lg="6">
                  <Form.Item :label="`s${n}特殊任务`">
                    <InputNumber
                      v-model:value="form[`s${n}SpecialTask`]"
                      :min="0"
                      class="w-full"
                    />
                  </Form.Item>
                </Col>
              </template>
            </Row>
          </div>

          <Divider orientation="left">通用配置</Divider>
          <Row :gutter="16">
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="最低工作">
                <InputNumber v-model:value="form.minWork" :min="0" class="w-full" />
              </Form.Item>
            </Col>
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="最低存款">
                <InputNumber v-model:value="form.minDeposit" :min="0" class="w-full" />
              </Form.Item>
            </Col>
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="上级反佣">
                <InputNumber
                  v-model:value="form.parentRebatePercent"
                  :min="0"
                  :max="100"
                  class="w-full"
                />
              </Form.Item>
            </Col>
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="充值提示">
                <Button
                  class="w-full"
                  @click="
                    openRichEditor(
                      '充值提示',
                      'rechargeHint',
                      '展示在充值相关页面的说明文案，支持粗体、列表等简单排版',
                    )
                  "
                >
                  编辑
                </Button>
              </Form.Item>
            </Col>

            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="商品低比重">
                <InputNumber
                  v-model:value="form.productLowWeightPercent"
                  :min="0"
                  :max="100"
                  class="w-full"
                />
              </Form.Item>
            </Col>
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="商品高百分比">
                <InputNumber
                  v-model:value="form.productHighPercent"
                  :min="0"
                  :max="100"
                  class="w-full"
                />
              </Form.Item>
            </Col>
            <Col :xs="24" :md="12" :lg="6">
              <Form.Item label="注册引导">
                <Button class="w-full" @click="openRichEditor('注册引导', 'registerGuide', '注册引导内容（HTML）')">
                  编辑
                </Button>
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">弹窗与文档</Divider>
          <Row :gutter="16">
            <Col :xs="24" :lg="12">
              <div class="pc-switch-block">
                <div class="pc-switch-row" :class="{ 'is-on': !!form.popup1Enabled }">
                  <div class="pc-switch-label">是否弹出1</div>
                  <div class="pc-switch-bar">{{ form.popup1Enabled ? '已弹出' : '未弹出' }}</div>
                  <div class="pc-switch-action">
                    <Switch v-model:checked="form.popup1Enabled" />
                  </div>
                </div>
                <div class="pc-switch-row" :class="{ 'is-on': !!form.popup2Enabled }">
                  <div class="pc-switch-label">是否弹出2</div>
                  <div class="pc-switch-bar">{{ form.popup2Enabled ? '已弹出' : '未弹出' }}</div>
                  <div class="pc-switch-action">
                    <Switch v-model:checked="form.popup2Enabled" />
                  </div>
                </div>
                <div class="pc-switch-row" :class="{ 'is-on': !!form.popup3Enabled }">
                  <div class="pc-switch-label">是否弹出3</div>
                  <div class="pc-switch-bar">{{ form.popup3Enabled ? '已弹出' : '未弹出' }}</div>
                  <div class="pc-switch-action">
                    <Switch v-model:checked="form.popup3Enabled" />
                  </div>
                </div>
              </div>

              <div class="mt-4">
                <Row :gutter="16">
                  <Col :xs="24" :md="12">
                    <Form.Item label="用户协议">
                      <Button class="w-full" @click="openRichEditor('用户协议', 'userAgreement', '用户协议（HTML）')">
                        编辑
                      </Button>
                    </Form.Item>
                  </Col>
                  <Col :xs="24" :md="12">
                    <Form.Item label="隐私政策">
                      <Button class="w-full" @click="openRichEditor('隐私政策', 'privacyPolicy', '隐私政策（HTML）')">
                        编辑
                      </Button>
                    </Form.Item>
                  </Col>
                  <Col :xs="24" :md="12">
                    <Form.Item label="常见问题">
                      <Button class="w-full" @click="openRichEditor('常见问题', 'faq', '常见问题（HTML）')">
                        编辑
                      </Button>
                    </Form.Item>
                  </Col>
                  <Col :xs="24" :md="12">
                    <Form.Item label="条款">
                      <Button class="w-full" @click="openRichEditor('条款', 'terms', '条款（HTML）')">
                        编辑
                      </Button>
                    </Form.Item>
                  </Col>
                </Row>
              </div>
            </Col>

            <Col :xs="24" :lg="12">
              <div class="pc-edit-block">
                <div class="pc-edit-row">
                  <div class="pc-edit-label">弹窗1</div>
                  <Button class="pc-edit-btn" @click="openRichEditor('弹窗1 内容', 'popup1Content', '弹窗1 内容（HTML）')">
                    编辑
                  </Button>
                </div>
                <div class="pc-edit-row">
                  <div class="pc-edit-label">弹窗2</div>
                  <Button class="pc-edit-btn" @click="openRichEditor('弹窗2 内容', 'popup2Content', '弹窗2 内容（HTML）')">
                    编辑
                  </Button>
                </div>
                <div class="pc-edit-row">
                  <div class="pc-edit-label">弹窗3</div>
                  <Button class="pc-edit-btn" @click="openRichEditor('弹窗3 内容', 'popup3Content', '弹窗3 内容（HTML）')">
                    编辑
                  </Button>
                </div>
              </div>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button :disabled="loading" @click="load({ notify: true })">
                刷新
              </Button>
              <Button :loading="saving" type="primary" @click="save">
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>

        <Modal
          v-model:open="richEditorOpen"
          :title="richEditorTitle"
          width="860px"
          ok-text="确定"
          cancel-text="取消"
          @ok="confirmRichEditor"
          @cancel="cancelRichEditor"
        >
          <RechargeNoteEditor v-model="richEditorValue" :empty-hint="currentEmptyHint" />
        </Modal>
      </Spin>
    </Card>
  </Page>
</template>

<style scoped>
.pc-grid-block {
  margin-bottom: 12px;
  padding: 10px 0 2px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.pc-grid-title {
  margin-bottom: 8px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.75);
}

.pc-switch-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pc-switch-row {
  display: grid;
  grid-template-columns: 110px 1fr 56px;
  align-items: center;
  gap: 12px;
}

.pc-switch-label {
  color: rgba(0, 0, 0, 0.75);
  font-size: 13px;
}

.pc-switch-bar {
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: white;
  background: #ef4444;
}

.pc-switch-row.is-on .pc-switch-bar {
  background: #22c55e;
}

.pc-switch-action {
  display: flex;
  justify-content: flex-end;
}

.pc-edit-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pc-edit-row {
  display: grid;
  grid-template-columns: 110px 1fr;
  align-items: center;
  gap: 12px;
}

.pc-edit-label {
  color: rgba(0, 0, 0, 0.75);
  font-size: 13px;
}

.pc-edit-btn {
  width: 100%;
  text-align: center;
}
</style>
