import { expect, test } from '@playwright/test';

test('datetime edits time with the shared picker and keeps it as a draft', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/#/components/date-time-picker#example-basic');
  const input = page.getByPlaceholder('选择发布时间');
  const initial = await input.inputValue();
  await input.click();
  const calendar = page.locator('.zt-date-picker__panel');
  await expect(calendar.locator('input[type="time"]')).toHaveCount(0);
  const time = calendar.getByRole('combobox', { name: '时间', exact: true });
  await time.press('ArrowDown');
  const panel = page.locator('.zt-time-picker__panel');
  await expect(panel.getByRole('listbox')).toHaveCount(3);
  await expect(panel.getByRole('listbox', { name: '小时' }).getByRole('option', { name: initial.slice(11, 13), exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(calendar).toBeVisible();
  await expect(time).toBeFocused();
  await time.click();
  await panel.getByRole('listbox', { name: '秒' }).getByRole('option', { name: '42', exact: true }).click();
  await panel.getByRole('button', { name: '确定', exact: true }).click();
  await expect(time).toHaveValue(initial.slice(11, 17) + '42');
  await expect(input).toHaveValue(initial);
  await calendar.getByRole('button', { name: '确定', exact: true }).click();
  await expect(input).toHaveValue(initial.slice(0, 17) + '42');
});

test('mobile datetime range can pick an earlier clock time on the following day', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto('/#/components/date-time-picker#example-range');
  const input = page.getByPlaceholder('请选择日期时间范围');
  await input.click();
  const calendar = page.locator('.zt-date-picker__panel');
  const start = calendar.locator('[data-date$="-10"]');
  const end = calendar.locator('[data-date$="-11"]');
  const startDate = await start.getAttribute('data-date');
  const endDate = await end.getAttribute('data-date');
  await start.click();
  await end.click();

  const panel = page.locator('.zt-time-picker__panel');
  await calendar.getByRole('combobox', { name: '开始时间' }).press('ArrowDown');
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('listbox', { name: '分钟' }).getByRole('option', { selected: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  for (const [label, hour] of [['开始时间', '17'], ['结束时间', '08']]) {
    const time = calendar.getByRole('combobox', { name: label });
    await time.click();
    await panel.getByRole('listbox', { name: '小时' }).getByRole('option', { name: hour, exact: true }).click();
    await panel.getByRole('button', { name: '确定', exact: true }).click();
    await expect(panel).toHaveCount(0);
    await expect(time).toBeFocused();
  }
  await expect(input).toHaveValue('');
  await calendar.getByRole('button', { name: '确定', exact: true }).click();
  await expect(input).toHaveValue(`${startDate} 17:00:00 至 ${endDate} 08:59:59`);
});
