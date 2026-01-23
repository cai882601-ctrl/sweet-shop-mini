<template>
  <view class="ss-icon" :style="iconStyle">
    <svg :viewBox="iconData.viewBox" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        :d="iconData.path"
        :stroke="color"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { icons, type IconName } from './icons'

interface Props {
  name: IconName
  color?: string
  size?: number | string
  strokeWidth?: number
}

const props = withDefaults(defineProps<Props>(), {
  color: '#333333',
  size: 24,
  strokeWidth: 1.5
})

// 获取图标数据
const iconData = computed(() => {
  return icons[props.name] || icons.home
})

// 计算图标样式
const iconStyle = computed(() => {
  const size = typeof props.size === 'number' ? `${props.size}rpx` : props.size
  return {
    width: size,
    height: size
  }
})
</script>

<style lang="scss" scoped>
.ss-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 100%;
    height: 100%;
    display: block;
  }
}
</style>
