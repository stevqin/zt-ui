import type { ZtComponentSize } from '../types'

export type ZtInputNumberSize = ZtComponentSize
export type ZtInputNumberControlsPosition = 'default' | 'left' | 'right'

export interface ZtInputNumberProps {
  /** 显式 true 启用下边框，false 强制普通边框；省略时继承最近 Form 的 underline。内部及弹出面板辅助控件保留普通边框。 */
  underline?: boolean
  modelValue?: number | null
  min?: number
  max?: number
  step?: number
  precision?: number
  /** 金额模式，输入时实时添加千分位，失焦时默认保留两位小数。绑定值仍为数字。 */
  money?: boolean
  stepStrictly?: boolean
  size?: ZtInputNumberSize
  disabled?: boolean
  readonly?: boolean
  controls?: boolean
  /** 下边框模式使用圆形步进按钮，默认 false，仅显示加减符号。 */
  roundControls?: boolean
  /** 普通模式的按钮位置；下边框模式始终将减号与加号放在输入框两侧。 */
  controlsPosition?: ZtInputNumberControlsPosition
}
