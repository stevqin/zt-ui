<script setup lang="ts">
import { computed, h, ref } from 'vue';
import type { ZtMenuItem } from '@ztechjs/zt-ui';
import { ZtIcon, ZtMenu } from '@ztechjs/zt-ui';
const items: ZtMenuItem[] = [
  {
    key: 'work',
    label: '工作台',
    icon: () => h(ZtIcon, { name: 'home' }),
    children: [
      { key: 'overview', label: '经营概览' },
      { key: 'tasks', label: '待办事项', description: '12' },
      {
        key: 'analytics',
        label: '经营分析',
        children: [
          {
            key: 'sales',
            label: '销售分析',
            children: [
              { key: 'retail', label: '门店销售' },
              { key: 'online', label: '线上销售' },
              { key: 'wholesale', label: '批发销售', disabled: true },
            ],
          },
          {
            key: 'customers',
            label: '客户分析',
            children: [
              { key: 'customer-growth', label: '客户增长' },
              { key: 'customer-retention', label: '客户留存' },
            ],
          },
        ],
      },
    ],
  },
  {
    key: 'goods',
    label: '商品管理',
    icon: () => h(ZtIcon, { name: 'file' }),
    children: [
      { key: 'products', label: '商品列表' },
      {
        key: 'inventory',
        label: '库存管理',
        children: [
          { key: 'stock', label: '库存查询' },
          {
            key: 'stock-movement',
            label: '库存流水',
            children: [
              { key: 'stock-in', label: '入库记录' },
              { key: 'stock-out', label: '出库记录' },
            ],
          },
        ],
      },
    ],
  },
  { key: 'settings', label: '系统设置', icon: () => h(ZtIcon, { name: 'settings' }), disabled: true },
];
const doubleItems: ZtMenuItem[] = items.map(item => {
  if (!item.children) return item;
  const split = item.key === 'work' ? 2 : 1;
  return {
    ...item,
    children: [
      { key: `${item.key}-general`, label: '常用入口', type: 'group', children: item.children.slice(0, split) },
      { key: `${item.key}-details`, label: item.key === 'work' ? '分析报表' : '库存业务', type: 'group', children: item.children.slice(split) },
    ],
  };
});
const doubleValue = ref('retail'),
  horizontalValue = ref('overview');
function selectedPath(key: string, nodes = items, parents: string[] = []): string[] {
  for (const item of nodes) {
    const path = [...parents, item.label];
    if (item.key === key) return path;
    const match = selectedPath(key, item.children ?? [], path);
    if (match.length) return match;
  }
  return [];
}
const doubleSelection = computed(() => selectedPath(doubleValue.value));
const doublePath = computed(() => doubleSelection.value.join(' / '));
const horizontalPath = computed(() => selectedPath(horizontalValue.value).join(' / '));
</script>
<template>
  <div style="overflow: auto">
    <p class="demo-instructions">点击侧栏底部箭头收起二级栏，再点击「商品管理」查看分组浮层。</p>
    <div class="double-workspace">
      <ZtMenu
        v-model="doubleValue"
        :items="doubleItems"
        mode="double"
        width="min(286px, 62%)"
        :rail-width="80"
        :default-expanded-keys="['analytics', 'sales']"
        aria-label="双栏工作台菜单"
        collapsible
      />
      <section class="double-content" aria-label="双栏演示工作区">
        <p class="double-path">双栏选择：{{ doublePath }}</p>
        <h4>{{ doubleSelection.at(-1) }}</h4>
      </section>
    </div>
    <h4>横向导航</h4>
    <ZtMenu
      v-model="horizontalValue"
      :items="items"
      mode="horizontal"
      menu-trigger="click"
      aria-label="横向工作台菜单"
    />
    <p>横向选择：{{ horizontalPath }}</p>
  </div>
</template>

<style scoped>
.demo-instructions {
  margin: 0 0 12px;
  color: var(--doc-muted);
}
.double-workspace {
  display: flex;
  min-width: 0;
  height: 350px;
  border: 1px solid var(--doc-border);
  border-radius: 10px;
  overflow: clip;
}
.double-workspace :deep(.zt-menu) {
  border-radius: 0;
  box-shadow: inset -1px 0 var(--doc-border);
}
.double-workspace :deep(.zt-menu--double) {
  --zt-menu-rail-background: #18314f;
  --zt-menu-rail-line: #345272;
  --zt-menu-rail-divider: transparent;
}
.double-workspace :deep(.zt-menu__category) {
  color: #d7e3f1;
  border-radius: 6px;
}
.double-workspace :deep(.zt-menu__category[aria-current]),
.double-workspace :deep(.zt-menu__category:hover:not([aria-disabled=true])) {
  color: #fff;
  background: #31577d;
}
.double-workspace :deep(.zt-menu__collapse) {
  background: #edf3fa;
  color: #274b70;
}
.double-workspace :deep(.zt-menu__collapse:hover) { background: #dce9f7; color: #18314f; }
.double-workspace :deep(.zt-menu__collapse[aria-expanded=false]) {
  background: #31577d;
  color: #fff;
  box-shadow: 0 2px 6px #10243b80;
}
.double-workspace :deep(.zt-menu__collapse[aria-expanded=false]:hover) { background: #416b94; }
.double-content {
  flex: 1;
  min-width: 0;
  padding: clamp(12px, 2vw, 24px);
  overflow: auto;
  background: var(--doc-surface);
}
.double-path {
  margin: 0 0 10px;
  color: var(--doc-muted);
  overflow-wrap: anywhere;
}
.double-content h4 {
  margin: 0;
  font-size: 20px;
  overflow-wrap: anywhere;
}
</style>
