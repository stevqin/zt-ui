<script setup lang="ts">
import { useZtControlReadonly } from '../form/useControlReadonly'
import { useZtSize } from '../config-provider/context'
import { computed, inject, provide, toRef } from 'vue'
import type { ZtCheckboxGroupProps, CheckboxGroupContext } from './types'
import { checkboxGroupKey } from './types'
import './checkbox.scss'
import { ztFormItemKey } from '../form/context'
import { useZtControlDisabled } from '../form/useControlDisabled'

defineOptions({ name: 'ZtCheckboxGroup', inheritAttrs: false })

const props = withDefaults(defineProps<ZtCheckboxGroupProps>(), {
  modelValue: () => [],
  segmented: false,
  disabled: false,
  min: 0,
  max: Infinity,
  status: 'primary',
})
const effectiveReadonly = useZtControlReadonly(() => props.readonly)
const formItem = inject(ztFormItemKey, undefined)
const configSize = useZtSize(props, () => formItem?.size.value)
const isDisabled = useZtControlDisabled(() => props.disabled)


const emit = defineEmits<{
  'update:modelValue': [val: unknown[]]
  change: [val: unknown[]]
}>()

function toggle(val: unknown) {
  if (isDisabled.value || effectiveReadonly.value) return
  const arr = [...(props.modelValue ?? [])]
  const idx = arr.indexOf(val)
  if (idx === -1) {
    if (props.max !== Infinity && arr.length >= props.max) return
    arr.push(val)
  } else {
    if (props.min !== 0 && arr.length <= props.min) return
    arr.splice(idx, 1)
  }
  emit('update:modelValue', arr)
  emit('change', arr)
  void formItem?.validate('change')
}

provide<CheckboxGroupContext>(checkboxGroupKey, {
  modelValue: toRef(props, 'modelValue'),
  disabled: isDisabled,
  readonly: effectiveReadonly,
  size: computed(() => configSize.value),
  status: computed(() => props.status),
  min: computed(() => props.min),
  max: computed(() => props.max),
  segmented: computed(() => props.segmented),
  toggle,
  isChecked: (val: unknown) => (props.modelValue ?? []).includes(val),
})
</script>

<template>
  <div
    class="zt-checkbox-group"
    :class="[
      { 'zt-checkbox-group--segmented': segmented },
      segmented && `zt-checkbox-group--${configSize}`,
    ]"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>
