import { computed, inject, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'
import { ztFormItemKey } from './context'

/** A field or control can restrict editing without overriding an ancestor restriction. */
export function useZtControlReadonly(
  local?: MaybeRefOrGetter<boolean | undefined>,
): ComputedRef<boolean> {
  const formItem = inject(ztFormItemKey, undefined)
  return computed(() => Boolean(toValue(local) || formItem?.readonly?.value))
}
