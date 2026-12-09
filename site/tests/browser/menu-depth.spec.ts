import { expect, test } from '@playwright/test';

for (const width of [1440, 390]) {
  test(`four-level menu navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/#/components/menu#example-modes');
    const demo = page.locator('#example-modes');
    const dual = demo.locator('.zt-menu--double');
    await expect(dual.locator('[data-menu-key="retail"]')).toHaveAttribute('aria-current', 'page');
    await dual.locator('[data-menu-key="online"]').click();
    await expect(demo).toContainText('双栏选择：工作台 / 经营分析 / 销售分析 / 线上销售');
    await expect(demo).toContainText('横向选择：工作台 / 经营概览');
    await dual.locator('[data-category="goods"]').click();
    await dual.locator('[data-menu-key="inventory"]').click();
    await dual.locator('[data-menu-key="stock-movement"]').click();
    await dual.locator('[data-menu-key="stock-out"]').click();
    await expect(demo).toContainText('双栏选择：商品管理 / 库存管理 / 库存流水 / 出库记录');

    await demo.locator('[data-horizontal-key="work"]').click();
    await page.locator('[data-horizontal-key="analytics"]').click();
    await page.locator('[data-horizontal-key="sales"]').click();
    await expect(page.locator('[data-horizontal-key="wholesale"]')).toHaveAttribute('aria-disabled', 'true');
    await page.locator('[data-horizontal-key="retail"]').click();
    await expect(demo).toContainText('横向选择：工作台 / 经营分析 / 销售分析 / 门店销售');
    await expect(page.locator('.zt-menu__horizontal-popup')).toHaveCount(0);
    await expect(demo).toContainText('双栏选择：商品管理 / 库存管理 / 库存流水 / 出库记录');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('collapse controls match the module title height at every size', async ({ page }) => {
  await page.goto('/#/components/menu');
  const sizePicker = page.getByRole('combobox', { name: '组件尺寸', exact: true });
  const menu = page.locator('#example-basic .zt-menu--vertical');
  const collapse = menu.locator('.zt-menu__collapse');
  const title = page.locator('#example-modes .zt-menu__module-title');
  const height = (locator: typeof collapse) => locator.evaluate(el => el.getBoundingClientRect().height);
  let previousHeight = 0;

  for (const size of ['mini', 'small', 'default', 'medium', 'large']) {
    await sizePicker.click();
    await page.getByRole('option', { name: size, exact: true }).click();
    await expect(menu).toHaveClass(new RegExp(`zt-menu--${size}\\b`));
    const titleHeight = await height(title);
    expect(titleHeight).toBeGreaterThan(previousHeight);
    expect(await height(collapse)).toBe(titleHeight);
    await collapse.click();
    await expect(collapse).toHaveAttribute('aria-expanded', 'false');
    expect(await height(collapse)).toBe(titleHeight);
    await collapse.click();
    previousHeight = titleHeight;
  }
});

test('double menu keeps the primary rail fixed as the secondary column moves the workspace', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/components/menu#example-modes');
  const demo = page.locator('#example-modes .double-workspace');
  const menu = demo.locator('.zt-menu--double');
  const workspace = demo.getByRole('region', { name: '双栏演示工作区' });
  const toggle = menu.locator('.zt-menu__collapse');
  await expect(workspace.getByRole('heading', { name: '门店销售' })).toBeVisible();
  await toggle.scrollIntoViewIfNeeded();

  async function sampleTransition() {
    return menu.evaluate(async el => {
      const workspace = el.nextElementSibling!;
      const rail = el.querySelector('.zt-menu__rail')!;
      const categories = [...rail.querySelectorAll('[data-category]')];
      const footer = el.querySelector('.zt-menu__collapse')!;
      const rect = (item: Element) => {
        const { x, y, width, height } = item.getBoundingClientRect();
        return [x, y, width, height];
      };
      const sample = () => ({
        rail: [rect(rail), ...categories.flatMap(item => [rect(item), ...[...item.children].map(rect)])],
        contentX: workspace.getBoundingClientRect().x,
        menuRight: el.getBoundingClientRect().right,
      });

      const start = sample();
      (footer as HTMLButtonElement).click();
      await new Promise(requestAnimationFrame);
      const animation = el.getAnimations().find((motion): motion is CSSTransition =>
        'transitionProperty' in motion && motion.transitionProperty === 'width');
      if (!animation) throw new Error('The menu width should transition');
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
      const middle = sample();
      animation.finish();
      await new Promise(requestAnimationFrame);
      return { start, middle, end: sample() };
    });
  }

  function expectRailToStayFixed(samples: Awaited<ReturnType<typeof sampleTransition>>) {
    expect(samples.middle.rail).toEqual(samples.start.rail);
    expect(samples.end.rail).toEqual(samples.start.rail);
    for (const sample of Object.values(samples)) {
      expect(sample.contentX).toBeCloseTo(sample.menuRight, 0);
    }
  }

  const closing = await sampleTransition();
  expectRailToStayFixed(closing);
  expect(closing.middle.contentX).toBeLessThan(closing.start.contentX);
  expect(closing.middle.contentX).toBeGreaterThan(closing.end.contentX);
  await expect(menu.locator('.zt-menu__content')).toHaveCount(0);

  await menu.locator('[data-category="goods"]').click();
  const flyout = page.getByRole('menu', { name: '商品管理子菜单' });
  await expect(flyout.getByText('常用入口')).toBeVisible();
  await expect(flyout.getByText('库存业务')).toBeVisible();
  await expect(workspace.getByRole('heading', { name: '门店销售' })).toBeVisible();

  const opening = await sampleTransition();
  expectRailToStayFixed(opening);
  expect(opening.middle.contentX).toBeGreaterThan(opening.start.contentX);
  expect(opening.middle.contentX).toBeLessThan(opening.end.contentX);
  await expect(flyout).toHaveCount(0);
  await expect(menu.locator('[data-menu-key="retail"]')).toHaveAttribute('aria-current', 'page');
});

test('double menu separates highlighted modules and moves the circular footer control', async ({ page }) => {
  await page.goto('/#/components/menu#example-modes');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const menu = page.locator('#example-modes .zt-menu--double');
  const current = menu.locator('[data-category="work"]');
  const adjacent = menu.locator('[data-category="goods"]');
  const toggle = menu.getByRole('button', { name: '折叠菜单' });

  async function expectSeparatedHighlights() {
    await adjacent.hover();
    const first = (await current.boundingBox())!;
    const second = (await adjacent.boundingBox())!;
    expect(second.y - (first.y + first.height)).toBe(3);
    await expect(current).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(adjacent).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }

  await expectSeparatedHighlights();
  await toggle.scrollIntoViewIfNeeded();
  const movement = await toggle.evaluate(async button => {
    const menu = button.closest('.zt-menu--double')!;
    const icon = button.querySelector('.zt-menu__collapse-icon')!;
    const sample = () => {
      const { x, y, width, height } = button.getBoundingClientRect();
      const menuBox = menu.getBoundingClientRect();
      return {
        x, y, width, height,
        radius: getComputedStyle(button).borderRadius,
        offset: menuBox.right - (x + width),
      };
    };
    const expanded = sample();
    (button as HTMLButtonElement).click();
    await new Promise(requestAnimationFrame);
    const rotate = icon.getAnimations().find(animation =>
      'transitionProperty' in animation && animation.transitionProperty === 'transform');
    const slide = button.getAnimations().find(animation =>
      'transitionProperty' in animation && ['right', 'inset-inline-end'].includes(String(animation.transitionProperty)));
    const rotationDuration = rotate?.effect?.getTiming().duration;
    await Promise.all([...menu.getAnimations({ subtree: true })].map(animation => animation.finished));
    const rail = menu.querySelector('.zt-menu__rail')!.getBoundingClientRect();
    return {
      expanded, collapsed: sample(), slide: Boolean(slide), rotationDuration,
      railCenter: rail.x + rail.width / 2, rotation: getComputedStyle(icon).transform,
    };
  });
  expect(movement.expanded).toMatchObject({ width: 32, height: 32, radius: '50%', offset: 7 });
  expect(movement.collapsed).toMatchObject({ width: 32, height: 32, y: movement.expanded.y });
  expect(movement.collapsed.x + movement.collapsed.width / 2).toBeCloseTo(movement.railCenter, 0);
  expect(movement.slide).toBe(true);
  expect(movement.rotationDuration).toBe(440);
  expect(movement.rotation).toBe('matrix(-1, 0, 0, -1, 0, 0)');
  await expectSeparatedHighlights();
});
