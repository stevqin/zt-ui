import { h, reactive, nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { ZtForm, ZtFormItem, ZtInput, ZtInputNumber, ZtSelect, ZtSwitch, ZtRadio, ZtRadioGroup, ZtCheckbox, ZtCheckboxGroup } from '../src'

const wrappers: ReturnType<typeof mount>[] = []
afterEach(() => { wrappers.splice(0).forEach(wrapper => wrapper.unmount()); document.body.innerHTML = '' })
function fixture(itemProps = {}, formProps = {}) {
  const itemState = reactive<Record<string, unknown>>(itemProps)
  const formState = reactive<Record<string, unknown>>(formProps)
  const inputState = reactive({disabled:false})
  const wrapper = mount({render: () => h(ZtForm, formState, {
    default: () => [
      h(ZtFormItem, { label: '字段', ...itemState }, () => [
        h(ZtInput, { modelValue: '名称', clearable: true, ...inputState }),
        h(ZtInputNumber, { modelValue: 10 }),
        h(ZtSelect, { options: [{value: 'a',label: '选项'}], filterable: true }),
        h(ZtSwitch),
        h(ZtRadioGroup, {}, () => h(ZtRadio, {value:'a'}, ()=>'单选')),
        h(ZtCheckboxGroup, {}, () => h(ZtCheckbox, {value:'a'}, ()=>'复选')),
      ]),
      h(ZtFormItem, {label:'相邻项'}, () => h(ZtInput, {modelValue:'可编辑'})),
    ],
  })}, {attachTo: document.body})
  wrappers.push(wrapper)
  return Object.assign(wrapper, {itemState, formState, inputState})
}

describe('FormItem inherited control states', () => {
  it('reactively makes descendant controls readonly without affecting siblings', async () => {
    const wrapper = fixture({readonly:true})
    const item = wrapper.findAllComponents(ZtFormItem)[0]!
    expect(item.getComponent(ZtInput).get('input').attributes('readonly')).toBeDefined()
    expect(item.getComponent(ZtInputNumber).get('input').attributes('readonly')).toBeDefined()
    expect(wrapper.findAllComponents(ZtInput).at(-1)!.get('input').attributes('readonly')).toBeUndefined()
    await item.getComponent(ZtSwitch).trigger('click')
    await item.getComponent(ZtRadio).get('input').trigger('change')
    await item.getComponent(ZtCheckbox).get('input').trigger('click')
    await item.getComponent(ZtSelect).get('input').trigger('click')
    await flushPromises()
    expect(item.getComponent(ZtSwitch).emitted('update:modelValue')).toBeUndefined()
    expect(item.getComponent(ZtRadioGroup).emitted('update:modelValue')).toBeUndefined()
    expect(item.getComponent(ZtCheckboxGroup).emitted('update:modelValue')).toBeUndefined()
    expect(document.querySelector('.zt-select__dropdown')).toBeNull()
    Object.assign(wrapper.itemState, {readonly:false}); await nextTick()
    expect(item.getComponent(ZtInput).get('input').attributes('readonly')).toBeUndefined()
    await item.getComponent(ZtSwitch).trigger('click')
    expect(item.getComponent(ZtSwitch).emitted('update:modelValue')).toEqual([[true]])
  })

  it('inherits item and form disabled states and restores only permitted controls', async () => {
    const wrapper = fixture({disabled:true})
    const item = wrapper.findAllComponents(ZtFormItem)[0]!
    for (const component of [ZtInput, ZtInputNumber, ZtSelect, ZtRadio, ZtCheckbox]) {
      expect(item.getComponent(component).get('input').attributes('disabled')).toBeDefined()
    }
    expect(item.getComponent(ZtSwitch).attributes('aria-disabled')).toBe('true')
    expect(wrapper.findAllComponents(ZtInput).at(-1)!.get('input').attributes('disabled')).toBeUndefined()
    Object.assign(wrapper.formState, {disabled:true}); await nextTick()
    Object.assign(wrapper.itemState, {disabled:false}); await nextTick()
    expect(item.getComponent(ZtInput).get('input').attributes('disabled')).toBeDefined()
    wrapper.inputState.disabled = true; await nextTick()
    Object.assign(wrapper.formState, {disabled:false}); await nextTick()
    expect(item.getComponent(ZtInput).get('input').attributes('disabled')).toBeDefined()
    expect(item.getComponent(ZtSelect).get('input').attributes('disabled')).toBeUndefined()
  })

  it('closes an open select when its FormItem becomes readonly', async () => {
    const wrapper = fixture()
    const item = wrapper.findAllComponents(ZtFormItem)[0]!
    await item.getComponent(ZtSelect).get('input').trigger('click')
    await flushPromises()
    expect(document.querySelector('.zt-select__dropdown')).not.toBeNull()
    Object.assign(wrapper.itemState, {readonly:true}); await nextTick()
    await flushPromises()
    expect(document.querySelector('.zt-select__dropdown')).toBeNull()
  })
})
