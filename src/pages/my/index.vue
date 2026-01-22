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
          <text class="upgrade-hint" v-if="memberInfo.nextLevel">
            再消费¥{{ memberInfo.amountToUpgrade }}升{{ getMemberLevelText(memberInfo.nextLevel) }}
          </text>
        </view>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: memberInfo.progressPercent + '%' }"></view>
        </view>
      </view>

      <view class="card-benefits">
        <text
          v-for="(benefit, index) in memberInfo.benefits"
          :key="index"
          class="benefit-tag"
        >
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
            <view class="tab-badge" v-if="tab.count > 0">{{ tab.count > 99 ? '99+' : tab.count }}</view>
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
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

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
  background-color: #faf8f5;
  padding-bottom: env(safe-area-inset-bottom);
}

// 用户信息区
.user-section {
  background: linear-gradient(135deg, #f5e6d3 0%, #fff8f0 100%);
  padding: 80rpx 32rpx 40rpx;

  .user-content {
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
  }

  .avatar-wrapper {
    width: 128rpx;
    height: 128rpx;
    border-radius: 50%;
    overflow: hidden;
    background-color: #fff;
    box-shadow: 0 4rpx 16rpx rgba(139, 69, 19, 0.15);
    flex-shrink: 0;

    .avatar {
      width: 100%;
      height: 100%;
    }
  }

  .user-info {
    flex: 1;
    min-width: 0;
    margin-left: 24rpx;

    .login-hint {
      display: block;
      font-size: 36rpx;
      font-weight: 600;
      color: #333;
    }

    .sub-hint {
      display: block;
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
    }

    .nickname {
      display: block;
      font-size: 36rpx;
      font-weight: 600;
      color: #333;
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
      font-size: 22rpx;
      padding: 6rpx 16rpx;
      border-radius: 20rpx;

      &.normal {
        color: #666;
        background-color: #f0f0f0;
      }

      &.silver {
        color: #6b7c93;
        background: linear-gradient(135deg, #e8eef5 0%, #d4dce8 100%);
      }

      &.gold {
        color: #8b6914;
        background: linear-gradient(135deg, #fff4d6 0%, #ffe4a0 100%);
      }

      &.black {
        color: #d4af37;
        background: linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%);
      }
    }

    .points-tag {
      font-size: 22rpx;
      color: #8b4513;
    }
  }

  .arrow {
    font-size: 40rpx;
    color: #ccc;
    flex-shrink: 0;
    margin-left: 16rpx;
  }
}

// 会员卡片
.member-card {
  margin: -20rpx 32rpx 24rpx;
  padding: 32rpx;
  border-radius: 24rpx;
  position: relative;
  overflow: hidden;

  &.normal {
    background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  }

  &.silver {
    background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%);
  }

  &.gold {
    background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
  }

  &.black {
    background: linear-gradient(135deg, #374151 0%, #111827 100%);
  }

  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 24rpx;

    .level-icon {
      font-size: 40rpx;
      margin-right: 12rpx;
    }

    .level-text {
      font-size: 32rpx;
      font-weight: 600;
      color: #fff;
    }
  }

  .card-body {
    margin-bottom: 24rpx;

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .spent {
        font-size: 26rpx;
        color: rgba(255, 255, 255, 0.9);
      }

      .upgrade-hint {
        font-size: 24rpx;
        color: rgba(255, 255, 255, 0.7);
      }
    }

    .progress-bar {
      height: 12rpx;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 6rpx;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background-color: #fff;
        border-radius: 6rpx;
        transition: width 0.3s ease;
      }
    }
  }

  .card-benefits {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;

    .benefit-tag {
      font-size: 22rpx;
      color: rgba(255, 255, 255, 0.9);
      background-color: rgba(255, 255, 255, 0.2);
      padding: 8rpx 20rpx;
      border-radius: 20rpx;
    }
  }
}

// 通用卡片样式
.section-card {
  margin: 0 32rpx 24rpx;
  padding: 24rpx;
  background-color: #fff;
  border-radius: 24rpx;
  width: calc(100% - 64rpx);
  box-sizing: border-box;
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
      font-weight: 600;
      color: #333;
    }

    .more-btn {
      display: flex;
      align-items: center;

      .more-text {
        font-size: 26rpx;
        color: #999;
      }

      .arrow {
        font-size: 28rpx;
        color: #ccc;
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

      .tab-icon-wrapper {
        position: relative;
        width: 80rpx;
        height: 80rpx;
        display: flex;
        align-items: center;
        justify-content: center;

        .tab-icon {
          font-size: 48rpx;
        }

        .tab-badge {
          position: absolute;
          top: -8rpx;
          right: -8rpx;
          min-width: 32rpx;
          height: 32rpx;
          line-height: 32rpx;
          font-size: 20rpx;
          color: #fff;
          background-color: #ff4d4f;
          border-radius: 16rpx;
          text-align: center;
          padding: 0 8rpx;
        }
      }

      .tab-label {
        font-size: 24rpx;
        color: #666;
        margin-top: 12rpx;
      }
    }
  }
}

// 资产入口
.assets-section {
  display: flex;
  align-items: center;
  padding: 32rpx 24rpx;

  .asset-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;

    .asset-count {
      font-size: 40rpx;
      font-weight: 600;
      color: #8b4513;
    }

    .asset-label {
      font-size: 24rpx;
      color: #666;
      margin-top: 8rpx;
    }
  }

  .asset-divider {
    width: 1rpx;
    height: 64rpx;
    background-color: #f0f0f0;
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
    padding: 32rpx 24rpx;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    &:active {
      background-color: #f9f9f9;
    }

    .menu-icon {
      font-size: 40rpx;
      width: 56rpx;
      flex-shrink: 0;
    }

    .menu-label {
      flex: 1;
      font-size: 30rpx;
      color: #333;
      min-width: 0;
    }

    .menu-arrow {
      font-size: 32rpx;
      color: #ccc;
      flex-shrink: 0;
    }
  }
}

// 底部安全区
.safe-bottom {
  height: calc(100rpx + env(safe-area-inset-bottom));
}
</style>
