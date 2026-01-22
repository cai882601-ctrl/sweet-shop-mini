<template>
  <view class="page">
    <view class="header">
      <text class="title">商家中心</text>
    </view>
    <view class="content">
      <text class="placeholder">商家中心页面开发中...</text>
    </view>
    <view class="bottom-placeholder"></view>
    <AdminTabBar current="/pages/admin/my/index" />
  </view>
</template>

<script setup lang="ts">
import AdminTabBar from '@/components/AdminTabBar.vue'
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  padding: 88rpx 32rpx 32rpx;
  background-color: #fff;

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

.content {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 200rpx 32rpx;

  .placeholder {
    font-size: 28rpx;
    color: #999;
  }
}

.bottom-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
