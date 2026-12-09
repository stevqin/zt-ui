import type { ZtComponentSize } from '../types'

export type ZtSwitchStatus = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
export type ZtSwitchSize = ZtComponentSize

export interface ZtSwitchProps {
  modelValue?: boolean | string | number
  disabled?: boolean
  /** 保留控件与当前值，禁止修改。 */
  readonly?: boolean
  loading?: boolean
  size?: ZtSwitchSize
  status?: ZtSwitchStatus
  activeText?: string
  inactiveText?: string
  activeValue?: boolean | string | number
  inactiveValue?: boolean | string | number
  width?: number | string
}
