<template>
  <view class="admin-tabbar">
    <view
      v-for="item in tabs"
      :key="item.path"
      class="tabbar-item"
      :class="{ active: currentPath === item.path }"
      @tap="switchTab(item.path)"
    >
      <text class="tabbar-icon">{{ item.icon }}</text>
      <text class="tabbar-label">{{ item.label }}</text>
    </view>
    <view class="safe-area"></view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  current: string
}>()

const tabs = [
  { path: '/pages/admin/dashboard/index', icon: '📊', label: '工作台' },
  { path: '/pages/admin/order/index', icon: '📋', label: '订单' },
  { path: '/pages/admin/product/index', icon: '🛍️', label: '商品' },
  { path: '/pages/admin/my/index', icon: '👤', label: '我的' }
]

const currentPath = computed(() => props.current)

function switchTab(path: string) {
  if (path === currentPath.value) return
  uni.redirectTo({ url: path })
}
</script>

<style lang="scss" scoped>
.admin-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  flex-wrap: wrap;
  background-color: #fff;
  border-top: 1rpx solid #f0f0f0;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 999;

  .tabbar-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 16rpx 0;
    min-width: 25%;

    .tabbar-icon {
      font-size: 44rpx;
      margin-bottom: 4rpx;
    }

    .tabbar-label {
      font-size: 22rpx;
      color: #999;
    }

    &.active {
      .tabbar-label {
        color: #8b4513;
        font-weight: 500;
      }
    }
  }

  .safe-area {
    width: 100%;
    height: env(safe-area-inset-bottom);
  }
}
</style>
