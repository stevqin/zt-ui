import { expect, test } from '@playwright/test';

test('underline steppers surround only the input underline at every size and placement', async ({ page }) => {
  await page.goto('/#/components/input-number#example-underline');
  const demo = page.locator('#example-underline');
  const input = demo.getByRole('spinbutton', { name: '圆形下边框数量', exact: true });
  const control = input.locator('..');
  for (const size of ['mini', 'small', 'default', 'medium', 'large']) {
    await control.evaluate((element, size) => {
      element.classList.remove(...Array.from(element.classList).filter(name => /^zt-input-number--(mini|small|medium|large)$/.test(name)));
      if (size !== 'default') element.classList.add(`zt-input-number--${size}`);
    }, size);
    for (const position of ['default', 'left', 'right']) {
      await control.evaluate((element, position) => {
        element.classList.remove('zt-input-number--controls-left', 'zt-input-number--controls-right');
        if (position !== 'default') element.classList.add(`zt-input-number--controls-${position}`);
      }, position);
      const decrease = control.getByRole('button', { name: '减少数值' });
      const increase = control.getByRole('button', { name: '增加数值' });
      const boxes = await Promise.all([decrease.boundingBox(), input.boundingBox(), increase.boundingBox()]);
      const [left, middle, right] = boxes.map(box => box!);
      expect(left.x + left.width).toBeLessThan(middle.x);
      expect(middle.x + middle.width).toBeLessThan(right.x);
      expect(left.width).toBeCloseTo(left.height);
      expect(right.width).toBeCloseTo(right.height);
      expect(left.y + left.height / 2).toBeCloseTo(right.y + right.height / 2);
      await expect(decrease).toHaveCSS('border-radius', '50%');
      for (const button of [decrease, increase]) {
        const glyph = await button.evaluate(element => {
          const style = getComputedStyle(element, '::before');
          const transform = style.transform === 'none' ? new DOMMatrix() : new DOMMatrix(style.transform);
          const width = Number.parseFloat(style.width);
          const height = Number.parseFloat(style.height);
          return {
            width,
            x: Number.parseFloat(style.left) + Number.parseFloat(style.marginLeft) + width / 2 + transform.e,
            y: Number.parseFloat(style.top) + Number.parseFloat(style.marginTop) + height / 2 + transform.f,
            centerX: element.clientWidth / 2,
            centerY: element.clientHeight / 2,
          };
        });
        expect(glyph.width % 2).toBe(0);
        expect(glyph.x).toBeCloseTo(glyph.centerX);
        expect(glyph.y).toBeCloseTo(glyph.centerY);
      }
      await expect(control).toHaveCSS('border-bottom-width', '0px');
      await expect(control).toHaveCSS('box-shadow', 'none');
      await expect(input).toHaveCSS('border-bottom-width', '1px');
      await input.focus();
      await expect(control).toHaveCSS('box-shadow', 'none');
      expect(await input.evaluate(element => getComputedStyle(element).boxShadow)).toContain('inset');
    }
  }
});

test('underline steppers retain stepping, limits, money, readonly and disabled behavior', async ({ page }) => {
  await page.goto('/#/components/input-number#example-underline');
  const demo = page.locator('#example-underline');
  const input = demo.getByRole('spinbutton', { name: '下边框数量', exact: true });
  const control = input.locator('..');
  for (const name of ['减少数值', '增加数值']) {
    const button = control.getByRole('button', { name });
    await expect(button).toBeVisible();
    await expect(button).toHaveCSS('background-image', 'none');
    await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(button).toHaveCSS('border-width', '0px');
    await expect(button).toHaveCSS('box-shadow', 'none');
    await button.hover();
    await expect(button).toHaveCSS('box-shadow', 'none');
    await expect(button).toHaveCSS('transform', 'none');
  }
  await control.getByRole('button', { name: '增加数值' }).click();
  await expect(input).toHaveValue('6');
  await control.getByRole('button', { name: '减少数值' }).click();
  await expect(input).toHaveValue('5');
  await input.fill('10');
  await input.press('Tab');
  await expect(control.getByRole('button', { name: '增加数值' })).toBeDisabled();
  await expect(demo.getByRole('spinbutton', { name: '下边框金额' })).toHaveValue('1,234.50');
  const readonly = demo.getByRole('spinbutton', { name: '下边框只读' });
  await expect(readonly).toHaveAttribute('readonly', '');
  for (const name of ['减少数值', '增加数值']) {
    const button = readonly.locator('..').getByRole('button', { name });
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
    await button.evaluate(element => (element as HTMLButtonElement).click());
  }
  await readonly.press('ArrowUp');
  await readonly.press('ArrowDown');
  await expect(readonly).toHaveValue('5');
  await expect(demo.getByRole('spinbutton', { name: '下边框禁用' })).toBeDisabled();
});

test('round steppers retain surface depth and press feedback in light and dark themes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/components/input-number#example-underline');
  const input = page.getByRole('spinbutton', { name: '圆形下边框数量', exact: true });
  const button = input.locator('..').getByRole('button', { name: '增加数值' });
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: '深色主题', exact: true }).click();
    await button.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const resting = await button.boundingBox();
    await button.hover();
    await expect(button).toHaveCSS('transform', 'none');
    expect(await button.boundingBox()).toEqual(resting);
    const raised = await button.evaluate(element => getComputedStyle(element).boxShadow);
    expect(raised).not.toBe('none');
    expect(await button.evaluate(element => getComputedStyle(element).backgroundImage)).toContain('linear-gradient');
    await page.mouse.down();
    await expect(button).toHaveCSS('transform', 'none');
    expect(await button.boundingBox()).toEqual(resting);
    await expect.poll(() => button.evaluate(element => getComputedStyle(element).boxShadow)).not.toBe(raised);
    await page.mouse.up();
  }
  await page.setViewportSize({ width: 390, height: 740 });
  await expect(input).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
