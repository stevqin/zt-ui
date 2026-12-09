import { expect, test } from '@playwright/test';

test('real Form fields keep their layout and values across editable, readonly and disabled states', async ({ page }) => {
  await page.goto('/#/components/form#example-readonly-preview');
  const demo = page.locator('#example-readonly-preview');
  const form = demo.locator('.state-fields');
  const name = form.getByRole('textbox', { name: '方案名称' });
  const department = form.getByRole('combobox', { name: '适用部门' });
  const effectiveDate = form.getByRole('combobox', { name: '生效日期' });
  const deadline = form.getByRole('combobox', { name: '结算截止时间' });
  const monthly = form.getByRole('radio', { name: '按月' });
  const quarter = form.getByRole('radio', { name: '按季度' });
  const attendance = form.getByRole('checkbox', { name: '出勤' });
  const active = form.getByRole('switch', { name: '方案启用' });
  const nameLabel = form.locator('.zt-form-item__label-text').first();
  const nameSurface = form.locator('.zt-input__wrapper').first();
  const lockMask = () => nameLabel.evaluate(label => getComputedStyle(label, '::after').maskImage);
  const backgroundImage = () => nameSurface.evaluate(surface => getComputedStyle(surface).backgroundImage);
  const chooseState = (state: string) => demo.getByRole('radio', { name: state, exact: true }).click();
  const layout = () => form.locator('.zt-form-item').evaluateAll(items => items.map(item => {
    const rect = item.getBoundingClientRect();
    const container = item.closest('.state-fields')!.getBoundingClientRect();
    return [rect.x - container.x, rect.y - container.y, rect.width, rect.height];
  }));

  await name.fill('总部薪酬核对方案');
  const editableLayout = await layout();
  const editableFill = await nameSurface.evaluate(surface => getComputedStyle(surface).backgroundColor);
  expect(await lockMask()).toBe('none');
  expect(await backgroundImage()).toBe('none');
  await chooseState('只读');
  await expect(name).toHaveAttribute('readonly', '');
  await expect(name).not.toBeDisabled();
  expect(await lockMask()).toContain('data:image/svg+xml');
  expect(await backgroundImage()).toBe('none');
  await expect(nameSurface).not.toHaveCSS('background-color', editableFill);
  await name.selectText();
  expect(await name.evaluate(input => {
    const field = input as HTMLInputElement;
    return field.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0);
  })).toBe('总部薪酬核对方案');
  await department.click();
  await department.press('ArrowDown');
  await expect(department).toHaveAttribute('aria-expanded', 'false');
  await expect(effectiveDate.locator('..').locator('.zt-date-picker__icon')).toBeVisible();
  await effectiveDate.click();
  await effectiveDate.press('ArrowDown');
  await expect(effectiveDate).toHaveAttribute('aria-expanded', 'false');
  await deadline.click();
  await deadline.press('ArrowDown');
  await expect(deadline).toHaveAttribute('aria-expanded', 'false');
  await quarter.click();
  await monthly.press('ArrowRight');
  await expect(monthly).toBeChecked();
  await form.getByText('出勤', { exact: true }).click();
  await expect(attendance).toBeChecked();
  await active.click();
  await expect(active).toHaveAttribute('aria-checked', 'true');
  expect(await layout()).toEqual(editableLayout);

  await chooseState('禁用');
  await expect(name).toBeDisabled();
  expect(await lockMask()).toBe('none');
  expect(await backgroundImage()).toBe('none');
  await expect(department).toBeDisabled();
  await expect(deadline).toBeDisabled();
  await expect(monthly).toBeDisabled();
  await expect(attendance).toBeDisabled();
  await expect(active).toHaveAttribute('aria-disabled', 'true');
  expect(await layout()).toEqual(editableLayout);

  await chooseState('可编辑');
  await expect(name).toHaveValue('总部薪酬核对方案');
  await expect(name).not.toHaveAttribute('readonly', '');
});

test('form field hover, focus and validation use consistent borders with both appearances', async ({ page }) => {
  await page.goto('/#/components/form#example-readonly-preview');
  const demo = page.locator('#example-readonly-preview');
  const form = demo.locator('.state-fields');
  const name = form.getByRole('textbox', { name: '方案名称' });
  const surface = form.locator('.zt-input__wrapper').first();
  await name.hover();
  await expect(surface).toHaveCSS('border-top-color', 'rgb(191, 210, 255)');
  await name.focus();
  await expect(surface).toHaveCSS('border-top-color', 'rgb(36, 94, 219)');

  await demo.getByRole('switch', { name: '校验示例' }).click();
  await expect(form.getByText('该方案名称已存在')).toBeVisible();
  await name.hover();
  await name.focus();
  await expect(surface).toHaveCSS('border-top-color', 'rgb(239, 68, 68)');
  await demo.getByRole('switch', { name: '下边框' }).click();
  await expect(surface).toHaveCSS('border-top-width', '0px');
  await name.focus();
  await expect(surface).toHaveCSS('border-bottom-color', 'rgb(239, 68, 68)');

  await demo.getByRole('radio', { name: '禁用', exact: true }).click();
  await expect(surface).toHaveCSS('border-bottom-style', 'dashed');
  await expect(surface).toHaveCSS('box-shadow', 'none');

  await page.getByRole('button', { name: '深色主题', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(name).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('dark readonly controls have a recessed surface and distinct tags', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/#/components/form#example-readonly-preview');
  await page.getByRole('button', { name: '深色主题', exact: true }).click();
  const demo = page.locator('#example-readonly-preview');
  const form = demo.locator('.state-fields');
  const surface = form.locator('.zt-input__wrapper').first();
  const inputTag = form.locator('.zt-input-tag');
  const firstTag = inputTag.locator('.zt-input-tag__tag').first();

  await expect(surface).toHaveCSS('background-color', 'rgb(52, 60, 73)');
  await demo.getByRole('radio', { name: '只读', exact: true }).click();
  await expect(surface).toHaveCSS('background-color', 'rgb(43, 51, 64)');
  await expect(inputTag).toHaveCSS('background-color', 'rgb(43, 51, 64)');
  await expect(firstTag).toHaveCSS('background-color', 'rgb(57, 78, 108)');
  await expect(firstTag).toHaveCSS('box-shadow', /inset/);
  await expect(firstTag).toHaveText('总部');

  await demo.getByRole('switch', { name: '下边框' }).click();
  await expect(inputTag).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.16)');
  await expect(firstTag).toHaveCSS('box-shadow', /inset/);
  const inset = () => firstTag.evaluate(tag => tag.getBoundingClientRect().left - tag.parentElement!.getBoundingClientRect().left);
  expect(await inset()).toBe(6);

  await demo.getByRole('radio', { name: '可编辑', exact: true }).click();
  await expect(inputTag).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect(await inset()).toBe(6);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await inset()).toBe(6);
});
