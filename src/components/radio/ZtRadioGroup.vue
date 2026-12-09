<script setup lang="ts">
import { useZtSize } from '../config-provider/context'
import { computed, provide, toRef, inject, useId } from 'vue'
import type { ZtRadioGroupProps, RadioGroupContext } from './types'
import { radioGroupKey } from './types'
import { ztFormItemKey } from '../form/context'
import { useZtControlDisabled } from '../form/useControlDisabled'
import './radio.scss'

defineOptions({ name: 'ZtRadioGroup', inheritAttrs: false })

const props = withDefaults(defineProps<ZtRadioGroupProps>(), {
  disabled: false,
  status: 'primary',
  segmented: false,
  checkmark: false,
  checkboxStyle: false,
})
const formItem = inject(ztFormItemKey, undefined)
const configSize = useZtSize(props, () => formItem?.size.value)
const groupId = useId()


const emit = defineEmits<{
  'update:modelValue': [val: unknown]
  change: [val: unknown]
}>()

provide<RadioGroupContext>(radioGroupKey, {
  name: computed(() => props.name ?? `zt-radio-${groupId}`),
  modelValue: toRef(props, 'modelValue'),
  disabled: useZtControlDisabled(() => props.disabled),
  readonly: computed(() => Boolean(props.readonly)),
  size: computed(() => configSize.value),
  status: computed(() => props.status),
  change(val) {
    if (props.readonly) return
    emit('update:modelValue', val)
    emit('change', val)
    void formItem?.validate('change')
  },
})
</script>

<template>
  <div
    class="zt-radio-group"
    :class="[
      `zt-radio-group--${checkboxStyle ? 'checkbox-style' : segmented || checkmark ? 'segmented' : 'default'}`,
      `zt-radio-group--${configSize}`,
      { 'zt-radio-group--checkmark': checkmark && !checkboxStyle },
    ]"
    role="radiogroup"
    :aria-readonly="readonly || undefined"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>
