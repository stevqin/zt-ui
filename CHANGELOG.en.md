# Changelog

**English** · [简体中文](./CHANGELOG.md)

## 0.13.10 — 2026-12-30

### Added

- **InputNumber** adds `round-controls`. Underline mode shows plain minus and plus symbols by default. Enable `round-controls` for circular buttons with highlights and shadows.

### Improved

- **InputNumber underline** spans only the numeric input, with minus and plus controls on opposite sides. Icons use centered whole-pixel dimensions across all five sizes. Hover and press feedback changes color, brightness, and shadows while keeping position and size fixed.

### Fixed

- **Readonly InputNumber** keeps both controls visible and prevents changes through clicks or arrow keys.

## 0.13.9 — 2026-12-09

### Added

- **FormItem state inheritance** adds `readonly` and `disabled`. Descendant controls inherit state changes while retaining their own restrictions and any disabled parent Form. Sibling fields keep independent states.
- **Readonly interactions** cover inputs, selections, date and time pickers, radios, checkboxes, switches, and other controls that support readonly. Changing a field to readonly or disabled closes open selection panels and preserves values.
- **Form examples** configure state on `ZtFormItem` to demonstrate editable, readonly, disabled, and validation styles.

## 0.13.8 — 2026-12-09

### Improved

- ZtMenu keeps the primary column in place as the secondary column expands or collapses. Adjacent modules retain spacing between selected and hovered states, and collapsed modules open grouped menus.
- Form controls share readonly, disabled, hover, focus, and validation styles. Dark readonly fields use a darker surface, InputTag chips retain visible borders, and underlined InputTag fields retain their leading inset.
- DateTimePicker uses TimePicker for hours, minutes, and seconds. Confirming a time updates the draft until the date panel is confirmed. Time popovers have tighter padding.

## 0.13.7 — 2026-11-26

### Fixed

- **ZtSelect multiple selection** associates an implicit native label with the input. Hovering or clicking a field label or selected tag text no longer targets a remove button. Remove buttons still work with the mouse and keyboard.
- **ZtInputNumber** focuses its input when an implicit native label is clicked. The stepper buttons keep their existing layout and behavior.

## 0.13.6 — 2026-11-25

### Fixed

- **ZtTable scrolling** resolves `max-height="100%"` against the available parent height. The vertical scrollbar starts below the header, and the header and rows scroll horizontally together. A subtle gradient separates the fixed column groups from the scrolling columns when needed.
- **ZtTable column filters** place sort and filter controls on the same line. Opening a filter with the keyboard focuses its options, and Escape returns focus to the header.

### Added

- **ZtTable row expansion** uses ZtIcon plus and minus glyphs by default. Set `collapsed-icon` and `expanded-icon` to imported Vue icon components or built-in icon names.

## 0.13.5 — 2026-11-17

### Fixed

- **Select multiple selection** preserves the scroll position in standard and virtual lists when toggling options, even if the parent recreates the same options. The dropdown stays in place while open, and selected tags wrap after it closes.

## 0.13.4 — 2026-11-13

### Added

- **RadioGroup** adds a `checkmark` mode with a transparent background and a shared outer border. A checkmark appears before the selected label. Option widths stay stable when selection changes, and the outer border follows `borderRadius`.
- **RadioGroup square style** adds `checkbox-style`. The group has no outer border, and a bold checkmark extends past the top-right corner of the empty square. The options remain mutually exclusive.
- **RadioGroup demos** use daily, weekly, monthly, quarterly, and annual reports to illustrate all three styles.

## 0.13.3 — 2026-11-13

### Added

- **InputNumber** adds a `money` option that groups digits while you type and preserves the caret position. It displays two decimal places on blur by default and accepts pasted amounts with a yuan symbol. The bound value remains a number or `null`.

## 0.13.2 — 2026-11-13

### Fixed

- **Menu** collapse controls match the module title height in both expanded and collapsed states. Heights for `mini`, `small`, `default`, `medium`, and `large` are 41.5, 43, 44.5, 46, and 47.5 px, respectively.

## 0.13.1 — 2026-11-05

### Improved

- **DatePicker and DateTimePicker** open in a bottom sheet on mobile. Date ranges use a single month at a time. The calendar and time fields scroll while shortcuts and action buttons stay visible.
- **Date ranges** can be previewed after selecting dates or a shortcut. Confirm applies the range. Cancel or tapping the backdrop discards the draft.
- **Footer actions** have 24px of clearance below the buttons, plus the device’s bottom safe area.

### Fixed

- Fixed a focus loss issue that closed the mobile picker when tapping to change months.

## 0.13.0 — 2026-11-03

This release improves the icon system, form validation feedback, and common component interactions, while refining navigation, examples, and appearance throughout the demo site.

### Added

- **Icon library and animation**: Added 240 line icons, bringing the total to 309 across 12 business categories. Supports `spin`, `pulse`, `bounce`, `shake`, and `draw` effects with hover, click, or continuous triggers.
- **AvatarGroup**: Added overlapping avatars, overflow counts, and a complete member panel. Avatars rise in sequence as the pointer moves across the group and return smoothly on exit. `member-click(item, index, event)` returns the business item, its index in the complete list, and the native event. Bind business data with `:item="member"` on each avatar.
- **ColorPicker underline mode**: Added `underline`, supporting an explicit local setting, inheritance from Form, and an explicit `false` override to retain a full border.

### Improved

- **Form validation feedback**: Refined label-adjacent, inline, floating, and summary feedback. Errors appear beside top labels or alongside controls in horizontal layouts, moving above controls in narrow containers. Floating messages stay outside document flow to prevent hover-induced layout jumps, while preserving accessible error associations and keyboard navigation.
- **Carousel / Splitter / Segmented motion**: Added directional, looping, and rapid-navigation transitions to Carousel. Splitter now uses a thin divider with a separate toggle handle and animated collapse/restore. Segmented animates the active indicator's position and dimensions.
- **Image preview**: Added hover and press feedback to close, navigation, zoom, and rotation controls, plus directional image transitions. The previous image remains visible until the next image loads. Improved loading failures, rapid navigation, and focus restoration.
- **Avatars and member panels**: Refined standalone avatars, image fallbacks, and semantic states. Groups expose 40% of the preceding avatar; hovered avatars become fully visible without skipping intermediate members. The overflow panel includes every member, keeps its title and count fixed, scrolls only the list, and prevents scroll chaining.
- **Descriptions**: Refined label/content hierarchy, borders, and spacing, including alternate layouts and long content on narrow screens.
- **InfiniteScroll**: Added global `size` inheritance and five density levels, with demo corners following the global radius. Added a concise paginated business-list example covering multiple fields, appended pages, completion checks, and request cancellation.

### Fixed

- **Icons and feedback examples**: Corrected geometry and proportions for messages, login/logout, filter lists, fingerprints, barcodes, USB, charging batteries, missed calls, and other icons. Completed custom Loading icon examples and aligned SVG strokes and sizing.
- **ColorPicker / ColorPickerPanel**: Removed the popup's double border while retaining the standalone panel border. Hue controls show the complete rainbow on first render, with thumbs positioned for the current color. Alpha controls display a checkerboard and a transparent-to-color gradient.
- **Tour spotlight**: Corrected target-wrapper measurements in the demo so the spotlight surrounds the entire button and remains aligned across steps, size changes, and scrolling.
- **Backtop local positioning**: Added `position="absolute"` for positioning inside a relative container, while keeping viewport-level `fixed` as the default. Corrected both local-scroll examples so each button stays with its own list.
- **Collapse**: Corrected the disclosure icon's shape, direction, and size.

### Documentation and examples

- **Component navigation**: Redesigned group hierarchy, icons, and selected states. Groups start expanded; pinned headings meet the header and fade into the scrolling menu with a frosted surface.
- **Icon gallery**: Grouped icons by business category. Search, animation, and trigger controls remain accessible while scrolling. Clicking an icon offers name and component-code copying.
- **Demos and release history**: Added interactive underline, member-click, and paginated-list examples. Release notes now include version summaries, categorized layouts, and version navigation, with light/dark and mobile support.

For earlier releases, see the [Chinese release history](./CHANGELOG.md).
