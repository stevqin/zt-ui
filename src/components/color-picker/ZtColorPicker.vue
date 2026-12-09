<script setup lang="ts">
import { useZtControlReadonly } from '../form/useControlReadonly'
import { entryStatusStyle } from '../autocomplete/status';
import { computed, inject, ref, toRef, watch } from 'vue';
import { ZtPopover } from '../popover';
import { ZtColorPickerPanel } from '../color-picker-panel';
import { useZtSize } from '../config-provider/context';
import { ztFormItemKey } from '../form/context';
import { useFormControlAppearance } from '../form/useFormControlAppearance';
import { parseColor, toHex } from './color';
import type { ZtColorPickerProps } from './types';
import './color-picker.scss';
defineOptions({ name: 'ZtColorPicker' });
const props = withDefaults(defineProps<ZtColorPickerProps>(), {
  underline: undefined,
  status: 'primary',
  modelValue: '',
  showAlpha: false,
  presets: () => [],
  disabled: false,
  readonly: false,
  clearable: false,
});
const effectiveReadonly = useZtControlReadonly(() => props.readonly)
const { underline } = useFormControlAppearance(toRef(props, 'underline'));
const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [value: string];
  confirm: [value: string];
  cancel: [];
  clear: [];
  'visible-change': [value: boolean];
}>();
const form = inject(ztFormItemKey, undefined),
  size = useZtSize(props, () => form?.size.value),
  disabled = computed(() => props.disabled || form?.disabled.value),
  visible = ref(false),
  button = ref<HTMLButtonElement>(),
  color = computed(() => parseColor(props.modelValue)),
  background = computed(() =>
    color.value ? toHex(color.value, true) : 'transparent',
  );
function setVisible(value: boolean) {
  if (value && (disabled.value || effectiveReadonly.value)) return;
  if (value !== visible.value) {
    visible.value = value;
    emit('visible-change', value);
  }
}
function close() {
  setVisible(false);
}
function commit(value: string) {
  if (disabled.value || effectiveReadonly.value) return;
  emit('update:modelValue', value);
  emit('change', value);
  close();
  button.value?.focus();
}
watch([disabled, () => effectiveReadonly.value], ([off, read]) => {
  if (off || read) close();
});
defineExpose({
  open: () => setVisible(true),
  close,
  focus: () => button.value?.focus(),
});
</script>
<template>
  <span
    class="zt-color-picker zt-entry-status"
    :data-zt-field-status="status"
    :style="
      entryStatusStyle(
        form?.validateState.value === 'error' ? 'danger' : status,
      )
    "
    :class="[`zt-color-picker--${size}`, { 'is-form-underline': underline, 'is-open': visible, 'is-disabled': disabled, 'is-readonly': effectiveReadonly }]"
    ><ZtPopover
      :visible="visible"
      trigger="click"
      :disabled="disabled || effectiveReadonly"
      :show-arrow="false"
      placement="bottom-start"
      @update:visible="setVisible"
      ><button
        :id="form?.inputId"
        ref="button"
        class="zt-color-picker__trigger"
        type="button"
        aria-label="选择颜色"
        :disabled="disabled"
        :aria-readonly="effectiveReadonly"
        :aria-expanded="visible"
        :aria-invalid="
          (!!modelValue && !color) ||
          form?.validateState.value === 'error' ||
          undefined
        "
        :aria-describedby="
          form?.validateMessage.value ? form.errorId : undefined
        "
        @blur="form?.validate('blur')"
      >
        <span :style="{ background }" /><span>{{
          modelValue || '选择颜色'
        }}</span></button
      ><template #content
        ><ZtColorPickerPanel
          v-if="visible"
          :model-value="modelValue"
          :status="status"
          :show-alpha="showAlpha"
          :presets="presets"
          :disabled="disabled"
          :readonly="effectiveReadonly"
          :clearable="clearable"
          :size="size"
          @update:model-value="commit"
          @confirm="emit('confirm', $event)"
          @cancel="
            close();
            emit('cancel');
          "
          @clear="emit('clear')" /></template></ZtPopover
  ></span>
</template>
