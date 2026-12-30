<script setup lang="ts">
import { ref } from 'vue';
import { ZtForm, ZtFormItem, ZtInputNumber } from '@ztechjs/zt-ui';
const value = ref<number | null>(5);
</script>

<template>
  <ZtForm underline label-position="top" class="number-underline-demo">
    <ZtFormItem label="纯符号">
      <ZtInputNumber v-model="value" :min="0" :max="10" aria-label="下边框数量" />
    </ZtFormItem>
    <ZtFormItem label="圆形按钮">
      <ZtInputNumber v-model="value" :min="0" :max="10" round-controls aria-label="圆形下边框数量" />
    </ZtFormItem>
    <ZtFormItem label="金额">
      <ZtInputNumber :model-value="1234.5" money :controls="false" aria-label="下边框金额" />
    </ZtFormItem>
    <ZtFormItem label="只读" readonly>
      <ZtInputNumber :model-value="5" round-controls aria-label="下边框只读" />
    </ZtFormItem>
    <ZtFormItem label="禁用" disabled>
      <ZtInputNumber :model-value="5" round-controls aria-label="下边框禁用" />
    </ZtFormItem>
  </ZtForm>
</template>

<style scoped>
.number-underline-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 20px 32px;
}
.number-underline-demo :deep(.zt-form-item) { margin: 0; }
</style>
