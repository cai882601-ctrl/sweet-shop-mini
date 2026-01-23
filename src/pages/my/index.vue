<template>
  <view class="page">
    <!-- 用户信息区 -->
    <view class="user-section" @tap="handleUserTap">
      <view class="user-content">
        <view class="avatar-wrapper">
          <image
            class="avatar"
            :src="isLoggedIn ? userInfo.avatar : '/static/default-avatar.png'"
            mode="aspectFill"
          />
        </view>
        <view class="user-info">
          <!-- 未登录状态 -->
          <template v-if="!isLoggedIn">
            <text class="login-hint">点击登录</text>
            <text class="sub-hint">登录享会员权益</text>
          </template>
          <!-- 已登录状态 -->
          <template v-else>
            <text class="nickname">{{ userInfo.nickname }}</text>
            <view class="user-tags">
              <text class="member-tag" :class="userInfo.memberLevel">
                {{ getMemberLevelText(userInfo.memberLevel) }}
              </text>
              <text class="points-tag">{{ userInfo.points }}积分</text>
            </view>
          </template>
        </view>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 会员卡片 -->
    <view v-if="isLoggedIn" class="member-card" :class="userInfo.memberLevel" @tap="goMemberCenter">
      <view class="card-header">
        <text class="level-icon">{{ getMemberIcon(userInfo.memberLevel) }}</text>
        <text class="level-text">{{ getMemberLevelText(userInfo.memberLevel) }}</text>
      </view>

      <view class="card-body">
        <view class="progress-info">
          <text class="spent">累计消费 ¥{{ memberInfo.totalSpent }}</text>
          <text v-if="memberInfo.nextLevel" class="upgrade-hint">
            再消费¥{{ memberInfo.amountToUpgrade }}升{{ getMemberLevelText(memberInfo.nextLevel) }}
          </text>
        </view>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: memberInfo.progressPercent + '%' }"></view>
        </view>
      </view>

      <view class="card-benefits">
        <text v-for="(benefit, index) in memberInfo.benefits" :key="index" class="benefit-tag">
          {{ benefit }}
        </text>
      </view>
    </view>

    <!-- 订单入口 -->
    <view class="section-card order-section">
      <view class="section-header" @tap="goOrderList('all')">
        <text class="section-title">我的订单</text>
        <view class="more-btn">
          <text class="more-text">全部</text>
          <text class="arrow">›</text>
        </view>
      </view>
      <view class="order-tabs">
        <view
          v-for="tab in orderTabs"
          :key="tab.status"
          class="order-tab-item"
          @tap="goOrderList(tab.status)"
        >
          <view class="tab-icon-wrapper">
            <text class="tab-icon">{{ tab.icon }}</text>
            <view v-if="tab.count > 0" class="tab-badge">
              {{ tab.count > 99 ? '99+' : tab.count }}
            </view>
          </view>
          <text class="tab-label">{{ tab.label }}</text>
        </view>
      </view>
    </view>

    <!-- 资产入口 -->
    <view class="section-card assets-section">
      <view class="asset-item" @tap="goCoupons">
        <text class="asset-count">{{ assetsInfo.couponCount }}</text>
        <text class="asset-label">优惠券</text>
      </view>
      <view class="asset-divider"></view>
      <view class="asset-item" @tap="goPoints">
        <text class="asset-count">{{ assetsInfo.points }}</text>
        <text class="asset-label">积分</text>
      </view>
      <view class="asset-divider"></view>
      <view class="asset-item" @tap="goFavorites">
        <text class="asset-count">{{ assetsInfo.favoriteCount }}</text>
        <text class="asset-label">收藏</text>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="section-card menu-section">
      <view
        v-for="(menu, index) in menuList"
        :key="index"
        class="menu-item"
        @tap="handleMenuTap(menu)"
      >
        <text class="menu-icon">{{ menu.icon }}</text>
        <text class="menu-label">{{ menu.label }}</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 底部安全区 -->
    <view class="safe-bottom"></view>

    <!-- 自定义TabBar -->
    <TabBar current="/pages/my/index" />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import TabBar from '@/components/common/TabBar/index.vue'

// 登录状态
const isLoggedIn = ref(true)

// 用户信息
const userInfo = reactive({
  avatar: '/static/default-avatar.png',
  nickname: '甜品爱好者',
  memberLevel: 'silver', // normal, silver, gold, black
  points: 500
})

// 会员信息
const memberInfo = reactive({
  totalSpent: 680,
  amountToUpgrade: 320,
  nextLevel: 'gold',
  progressPercent: 68, // 680/1000 = 68%
  benefits: ['专享9.5折', '生日礼', '优先取货']
})

// 订单统计
const orderTabs = reactive([
  { status: 'pending', label: '待付款', icon: '💰', count: 2 },
  { status: 'paid', label: '待取货', icon: '📦', count: 1 },
  { status: 'completed', label: '已完成', icon: '✅', count: 0 }
])

// 资产信息
const assetsInfo = reactive({
  couponCount: 3,
  points: 500,
  favoriteCount: 12
})

// 功能菜单
const menuList = [
  { icon: '📍', label: '取货地址', action: 'address' },
  { icon: '📞', label: '联系客服', action: 'service' },
  { icon: '👥', label: '邀请有礼', action: 'invite' },
  { icon: '⚙️', label: '设置', action: 'settings' },
  { icon: '❓', label: '帮助与反馈', action: 'help' }
]

// 获取会员等级文字
function getMemberLevelText(level: string): string {
  const levelMap: Record<string, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员',
    black: '黑卡会员'
  }
  return levelMap[level] || '普通会员'
}

// 获取会员图标
function getMemberIcon(level: string): string {
  const iconMap: Record<string, string> = {
    normal: '🏅',
    silver: '🥈',
    gold: '🥇',
    black: '👑'
  }
  return iconMap[level] || '🏅'
}

// 点击用户区域
function handleUserTap() {
  if (!isLoggedIn.value) {
    // 跳转登录
    uni.showToast({ title: '跳转登录页', icon: 'none' })
  } else {
    // 跳转个人资料
    uni.showToast({ title: '跳转个人资料', icon: 'none' })
  }
}

// 跳转会员中心
function goMemberCenter() {
  uni.showToast({ title: '跳转会员中心', icon: 'none' })
}

// 跳转订单列表
function goOrderList(status: string) {
  uni.navigateTo({ url: `/pages/order/index?tab=${status}` })
}

// 跳转优惠券
function goCoupons() {
  uni.showToast({ title: '跳转优惠券', icon: 'none' })
}

// 跳转积分
function goPoints() {
  uni.showToast({ title: '跳转积分', icon: 'none' })
}

// 跳转收藏
function goFavorites() {
  uni.showToast({ title: '跳转收藏', icon: 'none' })
}

// 菜单点击处理
function handleMenuTap(menu: { action: string; label: string }) {
  switch (menu.action) {
    case 'address':
      uni.showToast({ title: '查看取货地址', icon: 'none' })
      break
    case 'service':
      uni.showToast({ title: '联系客服', icon: 'none' })
      break
    case 'invite':
      uni.showToast({ title: '邀请有礼', icon: 'none' })
      break
    case 'settings':
      uni.showToast({ title: '跳转设置', icon: 'none' })
      break
    case 'help':
      uni.showToast({ title: '帮助与反馈', icon: 'none' })
      break
    default:
      break
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: $ss-bg-color;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

// 用户信息区 - 暖色渐变背景
.user-section {
  background: linear-gradient(180deg, $ss-bg-cream 0%, $ss-bg-color 100%);
  padding: 80rpx 32rpx 48rpx;
  padding-top: calc(80rpx + env(safe-area-inset-top));

  .user-content {
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
  }

  .avatar-wrapper {
    width: 140rpx;
    height: 140rpx;
    border-radius: 50%;
    overflow: hidden;
    background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
    box-shadow: 0 8rpx 24rpx rgba(196, 164, 107, 0.25);
    flex-shrink: 0;
    border: 4rpx solid $ss-bg-white;

    .avatar {
      width: 100%;
      height: 100%;
    }
  }

  .user-info {
    flex: 1;
    min-width: 0;
    margin-left: 28rpx;

    .login-hint {
      display: block;
      font-size: 38rpx;
      font-weight: 700;
      color: $ss-text-color;
    }

    .sub-hint {
      display: block;
      font-size: $ss-font-sm;
      color: $ss-text-placeholder;
      margin-top: 8rpx;
    }

    .nickname {
      display: block;
      font-size: 38rpx;
      font-weight: 700;
      color: $ss-text-color;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-tags {
      display: flex;
      align-items: center;
      margin-top: 12rpx;
      gap: 16rpx;
    }

    .member-tag {
      display: inline-block;
      font-size: $ss-font-xs;
      font-weight: 500;
      padding: 8rpx 20rpx;
      border-radius: 24rpx;

      &.normal {
        color: $ss-text-secondary;
        background-color: $ss-bg-color;
      }

      &.silver {
        color: #6b7c93;
        background: linear-gradient(135deg, #e8eef5 0%, #d4dce8 100%);
      }

      &.gold {
        color: $ss-primary-color;
        background: linear-gradient(135deg, $ss-primary-light 0%, rgba(196, 164, 107, 0.3) 100%);
      }

      &.black {
        color: #d4af37;
        background: linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%);
      }
    }

    .points-tag {
      font-size: $ss-font-xs;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }

  .arrow {
    font-size: 48rpx;
    color: rgba(196, 164, 107, 0.5);
    flex-shrink: 0;
    margin-left: 16rpx;
  }
}

// 会员卡片 - 品牌色系
.member-card {
  margin: -24rpx 32rpx 24rpx;
  padding: 32rpx;
  border-radius: $ss-radius-lg;
  position: relative;
  overflow: hidden;
  box-shadow: $ss-shadow-lg;

  &.normal {
    background: linear-gradient(135deg, #a8a29e 0%, #78716c 100%);
  }

  &.silver {
    background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%);
  }

  &.gold {
    background: linear-gradient(135deg, #c4a46b 0%, #9a7b4f 100%);
  }

  &.black {
    background: linear-gradient(135deg, #374151 0%, #111827 100%);
  }

  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 28rpx;

    .level-icon {
      font-size: 44rpx;
      margin-right: 12rpx;
    }

    .level-text {
      font-size: 34rpx;
      font-weight: 700;
      color: #fff;
      text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
    }
  }

  .card-body {
    margin-bottom: 28rpx;

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .spent {
        font-size: $ss-font-sm;
        color: rgba(255, 255, 255, 0.95);
      }

      .upgrade-hint {
        font-size: $ss-font-xs;
        color: rgba(255, 255, 255, 0.75);
      }
    }

    .progress-bar {
      height: 14rpx;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 7rpx;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background-color: #fff;
        border-radius: 7rpx;
        transition: width 0.3s ease;
        box-shadow: 0 2rpx 8rpx rgba(255, 255, 255, 0.3);
      }
    }
  }

  .card-benefits {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;

    .benefit-tag {
      font-size: $ss-font-xs;
      color: rgba(255, 255, 255, 0.95);
      background-color: rgba(255, 255, 255, 0.2);
      padding: 10rpx 24rpx;
      border-radius: 24rpx;
      backdrop-filter: blur(4px);
    }
  }
}

// 通用卡片样式 - 统一圆角和阴影
.section-card {
  margin: 0 32rpx 24rpx;
  padding: 28rpx;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  width: calc(100% - 64rpx);
  box-sizing: border-box;
  box-shadow: $ss-shadow-base;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

// 订单入口
.order-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32rpx;

    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: $ss-text-color;
    }

    .more-btn {
      display: flex;
      align-items: center;

      .more-text {
        font-size: $ss-font-sm;
        color: $ss-primary-color;
      }

      .arrow {
        font-size: 28rpx;
        color: $ss-primary-color;
        margin-left: 4rpx;
      }
    }
  }

  .order-tabs {
    display: flex;
    justify-content: space-around;

    .order-tab-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      padding: 16rpx 0;
      border-radius: $ss-radius-md;
      transition: all 0.2s ease;

      &:active {
        background-color: $ss-bg-cream;
      }

      .tab-icon-wrapper {
        position: relative;
        width: 88rpx;
        height: 88rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, $ss-bg-cream 0%, $ss-primary-light 100%);
        border-radius: 50%;

        .tab-icon {
          font-size: 44rpx;
        }

        .tab-badge {
          position: absolute;
          top: -4rpx;
          right: -4rpx;
          min-width: 36rpx;
          height: 36rpx;
          line-height: 36rpx;
          font-size: 20rpx;
          font-weight: 600;
          color: $ss-text-white;
          background: $ss-gradient-primary;
          border-radius: 18rpx;
          text-align: center;
          padding: 0 8rpx;
          box-shadow: 0 2rpx 8rpx rgba(196, 164, 107, 0.4);
        }
      }

      .tab-label {
        font-size: $ss-font-sm;
        color: $ss-text-secondary;
        margin-top: 16rpx;
        font-weight: 500;
      }
    }
  }
}

// 资产入口
.assets-section {
  display: flex;
  align-items: center;
  padding: 36rpx 24rpx;

  .asset-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12rpx 0;
    border-radius: $ss-radius-md;
    transition: all 0.2s ease;

    &:active {
      background-color: $ss-bg-cream;
    }

    .asset-count {
      font-size: 44rpx;
      font-weight: 700;
      color: $ss-primary-color;
    }

    .asset-label {
      font-size: $ss-font-sm;
      color: $ss-text-secondary;
      margin-top: 8rpx;
    }
  }

  .asset-divider {
    width: 2rpx;
    height: 72rpx;
    background: linear-gradient(
      180deg,
      transparent 0%,
      rgba(196, 164, 107, 0.3) 50%,
      transparent 100%
    );
    flex-shrink: 0;
  }
}

// 功能列表
.menu-section {
  padding: 0;
  overflow: hidden;

  .menu-item {
    display: flex;
    align-items: center;
    padding: 36rpx 28rpx;
    border-bottom: 1rpx solid rgba(196, 164, 107, 0.12);
    transition: all 0.2s ease;

    &:last-child {
      border-bottom: none;
    }

    &:active {
      background-color: $ss-bg-cream;
    }

    .menu-icon {
      font-size: 44rpx;
      width: 60rpx;
      flex-shrink: 0;
    }

    .menu-label {
      flex: 1;
      font-size: 30rpx;
      color: $ss-text-color;
      min-width: 0;
      font-weight: 500;
    }

    .menu-arrow {
      font-size: 36rpx;
      color: rgba(196, 164, 107, 0.5);
      flex-shrink: 0;
    }
  }
}

// 底部安全区
.safe-bottom {
  height: calc(120rpx + env(safe-area-inset-bottom));
}
</style>
