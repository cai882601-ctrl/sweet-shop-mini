<template>
  <view class="page">
    <!-- 头部 -->
    <view class="header">
      <view class="shop-info">
        <image class="shop-avatar" src="/static/images/shop-avatar.jpg" mode="aspectFill" />
        <view class="shop-detail">
          <text class="shop-name">甜蜜小屋</text>
          <view class="shop-status">
            <view class="status-dot"></view>
            <text class="status-text">营业中</text>
          </view>
        </view>
        <view class="edit-btn" @tap="goToShopSettings">
          <text>编辑</text>
        </view>
      </view>
    </view>

    <scroll-view class="content" scroll-y>
      <!-- 店铺数据概览 -->
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-value">{{ shopStats.totalOrders }}</text>
          <text class="stat-label">累计订单</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">¥{{ formatNumber(shopStats.totalSales) }}</text>
          <text class="stat-label">累计销售</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ shopStats.totalCustomers }}</text>
          <text class="stat-label">累计客户</text>
        </view>
      </view>

      <!-- 功能菜单 -->
      <view class="menu-section">
        <view class="section-title">店铺管理</view>
        <view class="menu-card">
          <view class="menu-item" @tap="goTo('shop-info')">
            <view class="menu-icon shop"></view>
            <text class="menu-text">店铺信息</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="goTo('pickup-settings')">
            <view class="menu-icon pickup"></view>
            <text class="menu-text">取货设置</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="goTo('notice-settings')">
            <view class="menu-icon notice"></view>
            <text class="menu-text">通知设置</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="goTo('print-settings')">
            <view class="menu-icon print"></view>
            <text class="menu-text">打印设置</text>
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>

      <view class="menu-section">
        <view class="section-title">其他功能</view>
        <view class="menu-card">
          <view class="menu-item" @tap="goTo('feedback')">
            <view class="menu-icon feedback"></view>
            <text class="menu-text">意见反馈</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="goTo('help')">
            <view class="menu-icon help"></view>
            <text class="menu-text">帮助中心</text>
            <text class="menu-arrow">›</text>
          </view>
          <view class="menu-item" @tap="goTo('about')">
            <view class="menu-icon about"></view>
            <text class="menu-text">关于我们</text>
            <view class="menu-extra">
              <text class="version">v1.0.0</text>
            </view>
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>

      <!-- 退出登录 -->
      <view class="logout-btn" @tap="handleLogout">
        <text>退出登录</text>
      </view>

      <!-- 底部间距 -->
      <view class="bottom-space"></view>
    </scroll-view>

    <AdminTabBar current="/pages/admin/my/index" />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AdminTabBar from '@/components/AdminTabBar.vue'
import { formatNumber } from '@/utils/format'

// Mock数据 - 店铺统计
const shopStats = ref({
  totalOrders: 2580,
  totalSales: 156800,
  totalCustomers: 892
})

// 跳转到店铺设置
function goToShopSettings() {
  uni.showToast({ title: '店铺设置', icon: 'none' })
}

// 跳转到各功能页
function goTo(page: string) {
  const pageNames: Record<string, string> = {
    'shop-info': '店铺信息',
    'pickup-settings': '取货设置',
    'notice-settings': '通知设置',
    'print-settings': '打印设置',
    feedback: '意见反馈',
    help: '帮助中心',
    about: '关于我们'
  }
  uni.showToast({ title: pageNames[page] || page, icon: 'none' })
}

// 退出登录
function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    confirmColor: '#C4A46B',
    success: res => {
      if (res.confirm) {
        uni.showToast({ title: '已退出登录', icon: 'none' })
        // 实际退出逻辑
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-color 100%);
  display: flex;
  flex-direction: column;
}

// 头部
.header {
  background: $ss-gradient-primary;
  padding: 32rpx;
  padding-top: calc(env(safe-area-inset-top) + 32rpx);
  padding-bottom: 48rpx;
}

.shop-info {
  display: flex;
  align-items: center;
}

.shop-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
  background: rgba(255, 255, 255, 0.2);
}

.shop-detail {
  flex: 1;
  margin-left: 24rpx;
}

.shop-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
  display: block;
  margin-bottom: 8rpx;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.shop-status {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.status-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background-color: #6b8e5b;
  box-shadow: 0 0 8rpx rgba(107, 142, 91, 0.5);
}

.status-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

.edit-btn {
  padding: 12rpx 28rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 32rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.4);

  text {
    font-size: 26rpx;
    color: #fff;
  }
}

// 内容区
.content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

// 数据概览卡片
.stats-card {
  display: flex;
  align-items: center;
  margin: -32rpx 32rpx 24rpx;
  padding: 32rpx 24rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: $ss-primary-color;
}

.stat-label {
  font-size: 24rpx;
  color: $ss-text-tertiary;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(196, 164, 107, 0.3) 50%,
    transparent 100%
  );
}

// 菜单区块
.menu-section {
  margin: 0 32rpx 24rpx;
}

.section-title {
  font-size: 26rpx;
  color: $ss-text-tertiary;
  margin-bottom: 16rpx;
  padding-left: 8rpx;
}

.menu-card {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 2rpx solid rgba(196, 164, 107, 0.08);

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: rgba(196, 164, 107, 0.08);
  }
}

.menu-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: $ss-radius-md;
  margin-right: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  &.shop {
    background: linear-gradient(135deg, rgba(196, 164, 107, 0.2) 0%, rgba(196, 164, 107, 0.1) 100%);

    &::before {
      content: '🏪';
      font-size: 24rpx;
    }
  }

  &.pickup {
    background: linear-gradient(135deg, rgba(107, 142, 91, 0.2) 0%, rgba(107, 142, 91, 0.1) 100%);

    &::before {
      content: '📍';
      font-size: 24rpx;
    }
  }

  &.notice {
    background: linear-gradient(135deg, rgba(91, 138, 196, 0.2) 0%, rgba(91, 138, 196, 0.1) 100%);

    &::before {
      content: '🔔';
      font-size: 24rpx;
    }
  }

  &.print {
    background: linear-gradient(135deg, rgba(193, 122, 110, 0.2) 0%, rgba(193, 122, 110, 0.1) 100%);

    &::before {
      content: '🖨️';
      font-size: 24rpx;
    }
  }

  &.feedback {
    background: linear-gradient(135deg, rgba(196, 164, 107, 0.2) 0%, rgba(196, 164, 107, 0.1) 100%);

    &::before {
      content: '💬';
      font-size: 24rpx;
    }
  }

  &.help {
    background: linear-gradient(135deg, rgba(91, 138, 196, 0.2) 0%, rgba(91, 138, 196, 0.1) 100%);

    &::before {
      content: '❓';
      font-size: 24rpx;
    }
  }

  &.about {
    background: linear-gradient(135deg, rgba(107, 142, 91, 0.2) 0%, rgba(107, 142, 91, 0.1) 100%);

    &::before {
      content: 'ℹ️';
      font-size: 24rpx;
    }
  }
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: $ss-text-primary;
}

.menu-extra {
  margin-right: 8rpx;
}

.version {
  font-size: 24rpx;
  color: $ss-text-tertiary;
}

.menu-arrow {
  font-size: 32rpx;
  color: $ss-text-tertiary;
}

// 退出登录按钮
.logout-btn {
  margin: 32rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 2rpx solid rgba(193, 122, 110, 0.2);
  text-align: center;

  text {
    font-size: 30rpx;
    color: #c17a6e;
    font-weight: 500;
  }

  &:active {
    background: rgba(193, 122, 110, 0.1);
  }
}

// 底部间距
.bottom-space {
  height: 40rpx;
}
</style>
