<script setup lang="ts">
import { useZtControlReadonly } from '../form/useControlReadonly'
import { useZtSize } from '../config-provider/context'
import { computed, inject } from 'vue'
import type { ZtRadioProps } from './types'
import { ztFormItemKey } from '../form/context'
import { useZtControlDisabled } from '../form/useControlDisabled'
import { radioGroupKey } from './types'
import './radio.scss'

defineOptions({ name: 'ZtRadio', inheritAttrs: false })

const props = withDefaults(defineProps<ZtRadioProps>(), {
  disabled: false,
  status: 'primary',
})
const effectiveReadonly = useZtControlReadonly(() => props.readonly)

const emit = defineEmits<{
  'update:modelValue': [val: unknown]
  change: [val: unknown]
}>()

const group = inject(radioGroupKey, null)

const formItem = inject(ztFormItemKey, undefined)
const isGroup = computed(() => !!group)
const isDisabled = useZtControlDisabled(() => props.disabled || group?.disabled.value || false)
const isReadonly = computed(() => Boolean(effectiveReadonly.value || group?.readonly?.value))
const actualSize = useZtSize(props, () => group?.size.value ?? formItem?.size.value)
const actualStatus = computed(() => group?.status.value ?? props.status)

const isChecked = computed(() => {
  const val = isGroup.value ? group!.modelValue.value : props.modelValue
  return val === props.label
})

const classes = computed(() => [
  'zt-radio',
  `zt-radio--${actualStatus.value}`,
  isChecked.value && 'is-checked',
  isDisabled.value && 'is-disabled',
  isReadonly.value && 'is-readonly',
  props.border && 'is-bordered',
  actualSize.value !== 'default' && `zt-radio--${actualSize.value}`,
])

function handleChange() {
  if (isDisabled.value || isReadonly.value) return
  const val = props.label
  if (isGroup.value) {
    group!.change(val)
  } else {
    emit('update:modelValue', val)
    emit('change', val)
    void formItem?.validate('change')
  }
}
function preventReadonlyChange(event: MouseEvent | KeyboardEvent) {
  if (!isReadonly.value) return
  if (event.type === 'click' || [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes((event as KeyboardEvent).key)) {
    event.preventDefault()
  }
}
</script>

<template>
  <label :class="classes" v-bind="$attrs">
    <span class="zt-radio__input">
      <span class="zt-radio__inner" />
      <input type="radio" :checked="isChecked" :disabled="isDisabled" :aria-description="isReadonly && !group ? '只读' : undefined" :name="group?.name.value ?? name" @click="preventReadonlyChange" @keydown="preventReadonlyChange" @change="handleChange" />
    </span>
    <span class="zt-radio__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
