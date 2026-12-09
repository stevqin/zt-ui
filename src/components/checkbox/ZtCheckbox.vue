<script setup lang="ts">
import { useZtControlReadonly } from '../form/useControlReadonly'
import { useZtSize } from '../config-provider/context'
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue'
import type { ZtCheckboxProps } from './types'
import { checkboxGroupKey } from './types'
import { ztFormItemKey } from '../form/context'
import { useZtControlDisabled } from '../form/useControlDisabled'
import './checkbox.scss'

defineOptions({ name: 'ZtCheckbox', inheritAttrs: false })

const props = withDefaults(defineProps<ZtCheckboxProps>(), {
  modelValue: false,
  disabled: false,
  indeterminate: false,
  status: 'primary',
  border: false,
  checked: false,
})
const effectiveReadonly = useZtControlReadonly(() => props.readonly)

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  change: [val: boolean]
}>()

const group = inject(checkboxGroupKey, null)
const formItem = inject(ztFormItemKey, undefined)
const isGroup = computed(() => !!group)
const selfVal = ref(props.modelValue)

watch(() => props.modelValue, value => {
  if (!isGroup.value) selfVal.value = value
})

onMounted(() => {
  // In group mode with value, auto-register checked state on mount
  if (isGroup.value && props.value !== undefined && props.checked) {
    if (!effectiveReadonly.value && !group!.isChecked(props.value)) {
      group!.toggle(props.value)
    }
  }
})

const isChecked = computed(() => {
  if (isGroup.value) {
    return group!.isChecked(props.value)
  }
  return selfVal.value
})

const isDisabled = useZtControlDisabled(() => props.disabled || group?.disabled.value || false)
const isReadonly = computed(() => Boolean(effectiveReadonly.value || group?.readonly?.value))

const actualSize = useZtSize(props, () => group?.size.value ?? formItem?.size.value)
const actualStatus = computed(() => group?.status.value ?? props.status)

const classes = computed(() => [
  'zt-checkbox',
  `zt-checkbox--${actualStatus.value}`,
  isChecked.value && 'is-checked',
  isDisabled.value && 'is-disabled',
  isReadonly.value && 'is-readonly',
  props.indeterminate && 'is-indeterminate',
  props.border && 'is-bordered',
  group?.segmented.value && 'is-segmented',
  actualSize.value !== 'default' && `zt-checkbox--${actualSize.value}`,
])

async function handleChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (!isDisabled.value && !isReadonly.value) {
    if (isGroup.value) {
      group!.toggle(props.value)
    } else {
      const next = !selfVal.value
      selfVal.value = next
      emit('update:modelValue', next)
      emit('change', next)
      void formItem?.validate('change')
    }
  }
  // Native activation mutates these properties before change fires. A group
  // limit (or a controlled parent) can reject the update without a Vue render.
  // Wait for accepted parent updates before restoring the resolved state.
  await nextTick()
  input.checked = isChecked.value
  input.indeterminate = props.indeterminate
}
function preventReadonlyChange(event: MouseEvent | KeyboardEvent) {
  if (!isReadonly.value) return
  if (event.type === 'click' || (event as KeyboardEvent).key === ' ') {
    event.preventDefault()
  }
}
</script>

<template>
  <label :class="classes" v-bind="$attrs">
    <span class="zt-checkbox__input">
      <span class="zt-checkbox__inner" />
      <input type="checkbox" :aria-hidden="$attrs.role === 'checkbox' ? true : undefined" :checked="isChecked" :indeterminate="indeterminate" :disabled="isDisabled" :aria-readonly="isReadonly || undefined" :name="name" :tabindex="$attrs.role === 'checkbox' ? -1 : undefined" @click="preventReadonlyChange" @keydown="preventReadonlyChange" @change="handleChange" />
    </span>
    <span v-if="$slots.default || label" class="zt-checkbox__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
