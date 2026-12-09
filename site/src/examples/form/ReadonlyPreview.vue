<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  ZtCheckbox, ZtCheckboxGroup, ZtColorPicker, ZtDatePicker, ZtDateTimePicker, ZtForm, ZtFormItem, ZtInput, ZtInputNumber,
  ZtInputTag, ZtPassword, ZtRadio, ZtRadioGroup, ZtSegmented, ZtSelect, ZtSwitch, ZtTimePicker,
  type ZtDatePickerValue, type ZtTimePickerValue,
} from '@ztechjs/zt-ui';

const modes = ['可编辑', '只读', '禁用'];
const mode = ref('可编辑');
const underline = ref(false);
const validation = ref(false);
const state = computed(() => ({
  readonly: mode.value === '只读',
  disabled: mode.value === '禁用',
}));
const departments = [
  { label: '品牌运营部', value: 'brand' },
  { label: '产品设计部', value: 'design' },
];
const channels = [
  { label: '站内消息', value: 'inbox' },
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
];
const model = reactive({
  name: '总部月度薪资方案',
  amount: 12500,
  department: 'brand',
  channels: ['inbox', 'email'],
  date: '2026-12-09' as ZtDatePickerValue,
  time: '09:30' as ZtTimePickerValue,
  deadline: '2026-12-09 18:00:00' as ZtDatePickerValue,
  tags: ['总部', '月度结算'],
  color: '#31577d',
  password: 'demo-only',
  cycle: 'monthly',
  sources: ['attendance'] as unknown[],
  active: true,
});
</script>

<template>
  <div class="state-demo">
    <div class="state-toolbar">
      <ZtSegmented v-model="mode" :options="modes" aria-label="表单组件状态" />
      <div class="state-options">
        <ZtSwitch v-model="underline" active-text="下边框" aria-label="下边框" />
        <ZtSwitch v-model="validation" active-text="校验示例" aria-label="校验示例" />
      </div>
      <p v-if="state.readonly">锁标记表示只读。文本值可以选中和复制。</p>
      <p v-else-if="state.disabled">字段不可聚焦或操作，已填值仍清晰可读。</p>
      <p v-else>修改任意字段，再切换状态查看同一控件的效果。</p>
    </div>
    <ZtForm
      :model="model"
      class="state-fields"
      :underline="underline"
      message-display="label"
      label-position="top"
      @submit.prevent
    >
      <ZtFormItem v-bind="state" label="方案名称" prop="name" :error="validation ? '该方案名称已存在' : undefined">
        <ZtInput v-model="model.name" clearable placeholder="请输入方案名称" />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="薪资基数" prop="amount">
        <ZtInputNumber v-model="model.amount" money :min="0" :step="500" />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="适用部门" prop="department">
        <ZtSelect v-model="model.department" :options="departments" clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="通知方式" prop="channels">
        <ZtSelect v-model="model.channels" :options="channels" multiple clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="生效日期" prop="date">
        <ZtDatePicker v-model="model.date" :status="validation ? 'warning' : 'primary'" clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="通知时间" prop="time">
        <ZtTimePicker v-model="model.time" :aria-readonly="state.readonly" clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="结算截止时间" prop="deadline">
        <ZtDateTimePicker v-model="model.deadline" clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="方案标签" prop="tags">
        <ZtInputTag v-model="model.tags" :placeholder="mode === '可编辑' ? '输入标签后回车' : ''" clearable />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="标记颜色" prop="color">
        <ZtColorPicker v-model="model.color" />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="管理口令（示例）" prop="password">
        <ZtPassword v-model="model.password" :status="validation ? 'success' : 'default'" :show-toggle="mode === '可编辑'" />
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="结算周期" prop="cycle">
        <ZtRadioGroup v-model="model.cycle" aria-label="结算周期">
          <ZtRadio label="monthly">按月</ZtRadio>
          <ZtRadio label="quarterly">按季度</ZtRadio>
        </ZtRadioGroup>
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="核算依据" prop="sources">
        <ZtCheckboxGroup v-model="model.sources" aria-label="核算依据">
          <ZtCheckbox value="attendance">出勤</ZtCheckbox>
          <ZtCheckbox value="performance">绩效</ZtCheckbox>
        </ZtCheckboxGroup>
      </ZtFormItem>
      <ZtFormItem v-bind="state" label="方案启用" prop="active">
        <ZtSwitch v-model="model.active" aria-label="方案启用" />
      </ZtFormItem>
    </ZtForm>
  </div>
</template>

<style scoped>
.state-demo {
  container-type: inline-size;
  border: 1px solid var(--doc-border);
  border-radius: 10px;
  background: var(--doc-bg);
}
.state-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 18px;
  padding: 14px 18px;
  border-block-end: 1px solid var(--doc-border);
  background: var(--doc-surface);
  border-radius: 10px 10px 0 0;
}
.state-options { display: flex; flex-wrap: wrap; gap: 12px; }
.state-toolbar p {
  flex-basis: 100%;
  margin: 0;
  color: var(--doc-muted);
  font-size: 13px;
}
.state-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px 22px;
  padding: 18px;
}
.state-fields :deep(.zt-form-item) { margin: 0; }
.state-fields :deep(.zt-form-item__label) { margin-block-end: 6px; }
.state-fields :deep(.zt-form-item__content > :is(.zt-input, .zt-input-number, .zt-select, .zt-date-picker, .zt-time-picker, .zt-input-tag, .zt-color-picker)) {
  width: 100%;
  min-width: 0;
}
.state-fields :deep(.zt-color-picker :is(.zt-popover__reference, .zt-color-picker__trigger)) { width: 100%; }
@container (max-width: 525px) {
  .state-fields { grid-template-columns: 1fr; }
}
</style>
