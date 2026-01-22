<template>
  <view class="page">
    <view class="header">
      <view class="header__left" @tap="goBack">
        <text class="back-icon">‹</text>
      </view>
      <text class="header__title">营销管理</text>
      <view class="header__right"></view>
    </view>

    <!-- 功能入口网格 -->
    <view class="entry-grid">
      <view class="entry-item" @tap="goToCoupon">
        <view class="entry-icon coupon">
          <text>🎫</text>
        </view>
        <text class="entry-label">优惠券管理</text>
      </view>
      <view class="entry-item" @tap="goToActivity">
        <view class="entry-icon activity">
          <text>📣</text>
        </view>
        <text class="entry-label">活动管理</text>
      </view>
      <view class="entry-item" @tap="goToInvite">
        <view class="entry-icon invite">
          <text>👥</text>
        </view>
        <text class="entry-label">邀请统计</text>
      </view>
      <view class="entry-item" @tap="goToAnalysis">
        <view class="entry-icon analysis">
          <text>📊</text>
        </view>
        <text class="entry-label">效果分析</text>
      </view>
    </view>

    <!-- 营销概览 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">本月营销数据</text>
        <text class="section-date">2026年1月</text>
      </view>
      <view class="overview-card">
        <view class="overview-row">
          <view class="overview-item">
            <text class="overview-value">156<text class="unit">张</text></text>
            <text class="overview-label">优惠券发放</text>
          </view>
          <view class="overview-item">
            <text class="overview-value">89<text class="unit">张</text></text>
            <text class="overview-label">优惠券使用</text>
          </view>
        </view>
        <view class="overview-row">
          <view class="overview-item">
            <text class="overview-value price">¥1,280</text>
            <text class="overview-label">优惠金额</text>
          </view>
          <view class="overview-item">
            <text class="overview-value price highlight">¥8,560</text>
            <text class="overview-label">带动销售</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 进行中的活动 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">进行中的活动</text>
        <view class="section-action" @tap="goToActivity">
          <text>全部</text>
          <text class="arrow">›</text>
        </view>
      </view>

      <view v-if="activeActivities.length === 0" class="empty-state">
        <text class="empty-text">暂无进行中的活动</text>
        <view class="empty-btn" @tap="goToActivity">
          <text>去创建活动</text>
        </view>
      </view>

      <view v-else class="activity-list">
        <view
          v-for="activity in activeActivities"
          :key="activity.id"
          class="activity-card"
        >
          <view class="activity-header">
            <view class="activity-title-row">
              <text class="activity-icon">🎉</text>
              <text class="activity-name">{{ activity.name }}</text>
            </view>
            <view class="activity-tag" :class="activity.status">
              <text>{{ getActivityStatusText(activity.status) }}</text>
            </view>
          </view>
          <text class="activity-rule">{{ activity.rule }}</text>
          <text class="activity-time">{{ activity.startDate }} - {{ activity.endDate }}</text>

          <view class="activity-stats">
            <view class="stat-item">
              <text class="stat-label">参与订单</text>
              <text class="stat-value">{{ activity.orderCount }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">优惠金额</text>
              <text class="stat-value">¥{{ activity.discountAmount }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">带动销售</text>
              <text class="stat-value highlight">¥{{ activity.salesAmount }}</text>
            </view>
          </view>

          <view class="activity-actions">
            <view class="action-btn" @tap="viewActivityData(activity)">
              <text>数据</text>
            </view>
            <view class="action-btn" @tap="editActivity(activity)">
              <text>编辑</text>
            </view>
            <view class="action-btn danger" @tap="stopActivity(activity)">
              <text>终止</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 优惠券概览 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">优惠券概览</text>
        <view class="section-action" @tap="goToCoupon">
          <text>管理</text>
          <text class="arrow">›</text>
        </view>
      </view>

      <view class="coupon-overview">
        <view class="coupon-summary">
          <text class="coupon-icon">📋</text>
          <text class="coupon-summary-text">当前有效优惠券 <text class="coupon-count">{{ activeCoupons.length }}</text> 张</text>
        </view>

        <view v-if="activeCoupons.length === 0" class="empty-coupon">
          <text>暂无有效优惠券</text>
        </view>

        <view v-else class="coupon-list">
          <view
            v-for="coupon in activeCoupons"
            :key="coupon.id"
            class="coupon-item"
          >
            <view class="coupon-info">
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-rule">{{ coupon.rule }}</text>
            </view>
            <view class="coupon-stats">
              <text class="coupon-issued">已领取 <text class="num">{{ coupon.issuedCount }}</text>/{{ coupon.totalCount }}</text>
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: (coupon.issuedCount / coupon.totalCount * 100) + '%' }"></view>
              </view>
            </view>
          </view>
        </view>

        <view class="coupon-action" @tap="createCoupon">
          <text class="plus">+</text>
          <text>创建优惠券</text>
        </view>
      </view>
    </view>

    <!-- 创建优惠券弹窗 -->
    <view v-if="showCreateCouponModal" class="modal-overlay" @tap="closeCreateCouponModal">
      <view class="modal coupon-modal" @tap.stop>
        <view class="modal__header">
          <text class="modal__title">创建优惠券</text>
          <view class="modal__close" @tap="closeCreateCouponModal">
            <text>×</text>
          </view>
        </view>
        <scroll-view class="modal__body" scroll-y>
          <view class="form-content">
          <view class="form-section">
            <text class="form-section-title">基本信息</text>
            <view class="form-item">
              <text class="form-label">优惠券名称</text>
              <input class="form-input" v-model="newCoupon.name" placeholder="请输入优惠券名称" />
            </view>
            <view class="form-item">
              <text class="form-label">优惠类型</text>
              <view class="form-options">
                <view
                  v-for="type in couponTypes"
                  :key="type.value"
                  class="form-option"
                  :class="{ selected: newCoupon.type === type.value }"
                  @tap="newCoupon.type = type.value"
                >
                  <text>{{ type.label }}</text>
                </view>
              </view>
            </view>
            <view class="form-item">
              <text class="form-label">{{ newCoupon.type === 'percent' ? '折扣率' : '优惠金额' }}</text>
              <view class="form-input-group">
                <text v-if="newCoupon.type !== 'percent'" class="input-prefix">¥</text>
                <input
                  class="form-input"
                  type="number"
                  v-model="newCoupon.value"
                  :placeholder="newCoupon.type === 'percent' ? '如85表示8.5折' : '请输入金额'"
                />
                <text v-if="newCoupon.type === 'percent'" class="input-suffix">%</text>
              </view>
            </view>
            <view class="form-item">
              <text class="form-label">使用门槛</text>
              <view class="form-input-group">
                <text class="input-prefix">满 ¥</text>
                <input class="form-input" type="number" v-model="newCoupon.minAmount" placeholder="0" />
                <text class="input-suffix">可用</text>
              </view>
            </view>
          </view>

          <view class="form-section">
            <text class="form-section-title">发放设置</text>
            <view class="form-item">
              <text class="form-label">发放总量</text>
              <view class="form-input-group">
                <input class="form-input" type="number" v-model="newCoupon.totalCount" placeholder="100" />
                <text class="input-suffix">张</text>
              </view>
            </view>
            <view class="form-item">
              <text class="form-label">每人限领</text>
              <view class="form-input-group">
                <input class="form-input" type="number" v-model="newCoupon.limitPerUser" placeholder="1" />
                <text class="input-suffix">张</text>
              </view>
            </view>
          </view>

          <view class="form-section">
            <text class="form-section-title">有效期</text>
            <view class="form-item">
              <text class="form-label">开始日期</text>
              <picker mode="date" :value="newCoupon.startDate" @change="e => newCoupon.startDate = e.detail.value">
                <view class="form-picker">
                  <text>{{ newCoupon.startDate || '请选择' }}</text>
                  <text class="picker-arrow">›</text>
                </view>
              </picker>
            </view>
            <view class="form-item">
              <text class="form-label">结束日期</text>
              <picker mode="date" :value="newCoupon.endDate" @change="e => newCoupon.endDate = e.detail.value">
                <view class="form-picker">
                  <text>{{ newCoupon.endDate || '请选择' }}</text>
                  <text class="picker-arrow">›</text>
                </view>
              </picker>
            </view>
          </view>
          </view>
        </scroll-view>
        <view class="modal__footer">
          <view class="modal-btn cancel" @tap="closeCreateCouponModal">
            <text>取消</text>
          </view>
          <view class="modal-btn confirm" @tap="saveCoupon">
            <text>创建</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

// Mock数据 - 进行中的活动
const activeActivities = ref([
  {
    id: '1',
    name: '周末特惠',
    rule: '全场8.5折',
    startDate: '1月20日',
    endDate: '1月21日',
    status: 'active',
    orderCount: 28,
    discountAmount: 480,
    salesAmount: 3200
  },
  {
    id: '2',
    name: '新年满减',
    rule: '满100减15',
    startDate: '1月15日',
    endDate: '1月31日',
    status: 'active',
    orderCount: 56,
    discountAmount: 840,
    salesAmount: 5600
  }
])

// Mock数据 - 有效优惠券
const activeCoupons = ref([
  {
    id: '1',
    name: '新人10元券',
    rule: '满50减10 | 全场通用',
    totalCount: 100,
    issuedCount: 45,
    usedCount: 32
  },
  {
    id: '2',
    name: '满100减10',
    rule: '满100减10 | 全场通用',
    totalCount: 200,
    issuedCount: 68,
    usedCount: 45
  },
  {
    id: '3',
    name: '会员9折券',
    rule: '9折 | 会员专享',
    totalCount: 50,
    issuedCount: 28,
    usedCount: 20
  }
])

function getActivityStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    active: '进行中',
    pending: '未开始',
    ended: '已结束',
    stopped: '已终止'
  }
  return statusMap[status] || ''
}

// 导航
function goBack() {
  uni.navigateBack()
}

function goToCoupon() {
  uni.showToast({ title: '优惠券管理', icon: 'none' })
}

function goToActivity() {
  uni.showToast({ title: '活动管理', icon: 'none' })
}

function goToInvite() {
  uni.showToast({ title: '邀请统计', icon: 'none' })
}

function goToAnalysis() {
  uni.showToast({ title: '效果分析', icon: 'none' })
}

// 活动操作
function viewActivityData(activity: any) {
  uni.showToast({ title: `查看${activity.name}数据`, icon: 'none' })
}

function editActivity(activity: any) {
  uni.showToast({ title: `编辑${activity.name}`, icon: 'none' })
}

function stopActivity(activity: any) {
  uni.showModal({
    title: '确认终止',
    content: `确定要终止"${activity.name}"活动吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '活动已终止', icon: 'success' })
      }
    }
  })
}

// 创建优惠券
const showCreateCouponModal = ref(false)

const couponTypes = [
  { label: '满减券', value: 'fixed' },
  { label: '折扣券', value: 'percent' },
  { label: '赠品券', value: 'gift' }
]

const newCoupon = reactive({
  name: '',
  type: 'fixed',
  value: '',
  minAmount: '',
  totalCount: '100',
  limitPerUser: '1',
  startDate: '',
  endDate: ''
})

function createCoupon() {
  // 重置表单
  newCoupon.name = ''
  newCoupon.type = 'fixed'
  newCoupon.value = ''
  newCoupon.minAmount = ''
  newCoupon.totalCount = '100'
  newCoupon.limitPerUser = '1'
  newCoupon.startDate = ''
  newCoupon.endDate = ''
  showCreateCouponModal.value = true
}

function closeCreateCouponModal() {
  showCreateCouponModal.value = false
}

function saveCoupon() {
  if (!newCoupon.name) {
    uni.showToast({ title: '请输入优惠券名称', icon: 'none' })
    return
  }
  if (!newCoupon.value) {
    uni.showToast({ title: '请输入优惠金额', icon: 'none' })
    return
  }

  uni.showToast({ title: '优惠券创建成功', icon: 'success' })
  closeCreateCouponModal()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 40rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 88rpx 32rpx 32rpx;
  background-color: #fff;

  &__left {
    width: 60rpx;

    .back-icon {
      font-size: 48rpx;
      color: #333;
    }
  }

  &__title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }

  &__right {
    width: 60rpx;
  }
}

// 功能入口网格
.entry-grid {
  display: flex;
  flex-wrap: wrap;
  background-color: #fff;
  padding: 24rpx;
  margin: 24rpx 32rpx;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.entry-item {
  width: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 0;
}

.entry-icon {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20rpx;
  margin-bottom: 16rpx;

  text {
    font-size: 40rpx;
  }

  &.coupon {
    background-color: #fff3e0;
  }

  &.activity {
    background-color: #e8f5e9;
  }

  &.invite {
    background-color: #e3f2fd;
  }

  &.analysis {
    background-color: #fce4ec;
  }
}

.entry-label {
  font-size: 26rpx;
  color: #333;
}

// 区块
.section {
  margin: 24rpx 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.section-date {
  font-size: 24rpx;
  color: #999;
}

.section-action {
  display: flex;
  align-items: center;
  gap: 4rpx;

  text {
    font-size: 26rpx;
    color: #8b5a2b;
  }

  .arrow {
    font-size: 28rpx;
  }
}

// 营销概览卡片
.overview-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.overview-row {
  display: flex;

  &:first-child {
    margin-bottom: 24rpx;
    padding-bottom: 24rpx;
    border-bottom: 2rpx solid #f5f5f5;
  }
}

.overview-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.overview-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;

  .unit {
    font-size: 24rpx;
    font-weight: 400;
    color: #666;
    margin-left: 4rpx;
  }

  &.price {
    color: #8b5a2b;
  }

  &.highlight {
    color: #e67e22;
  }
}

.overview-label {
  font-size: 24rpx;
  color: #999;
}

// 空状态
.empty-state {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 60rpx 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.empty-btn {
  padding: 16rpx 40rpx;
  background-color: #8b5a2b;
  border-radius: 8rpx;

  text {
    font-size: 26rpx;
    color: #fff;
  }
}

// 活动列表
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.activity-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.activity-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.activity-icon {
  font-size: 32rpx;
}

.activity-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.activity-tag {
  padding: 6rpx 16rpx;
  border-radius: 6rpx;

  text {
    font-size: 22rpx;
  }

  &.active {
    background-color: #e8f5e9;

    text {
      color: #27ae60;
    }
  }

  &.pending {
    background-color: #fff3e0;

    text {
      color: #e67e22;
    }
  }

  &.ended, &.stopped {
    background-color: #f5f5f5;

    text {
      color: #999;
    }
  }
}

.activity-rule {
  font-size: 28rpx;
  color: #8b5a2b;
  font-weight: 500;
  margin-bottom: 8rpx;
}

.activity-time {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 20rpx;
}

.activity-stats {
  display: flex;
  background-color: #faf8f5;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
}

.stat-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;

  &.highlight {
    color: #e67e22;
  }
}

.activity-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
}

.action-btn {
  padding: 12rpx 28rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;

  text {
    font-size: 24rpx;
    color: #666;
  }

  &.danger {
    text {
      color: #e74c3c;
    }
  }
}

// 优惠券概览
.coupon-overview {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.coupon-summary {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.coupon-icon {
  font-size: 32rpx;
}

.coupon-summary-text {
  font-size: 28rpx;
  color: #333;

  .coupon-count {
    font-weight: 600;
    color: #8b5a2b;
  }
}

.empty-coupon {
  padding: 40rpx 0;
  text-align: center;

  text {
    font-size: 26rpx;
    color: #999;
  }
}

.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.coupon-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.coupon-info {
  flex: 1;
  min-width: 0;
}

.coupon-name {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  display: block;
  margin-bottom: 6rpx;
}

.coupon-rule {
  font-size: 22rpx;
  color: #999;
}

.coupon-stats {
  text-align: right;
}

.coupon-issued {
  font-size: 22rpx;
  color: #666;
  display: block;
  margin-bottom: 8rpx;

  .num {
    color: #8b5a2b;
    font-weight: 500;
  }
}

.progress-bar {
  width: 120rpx;
  height: 8rpx;
  background-color: #f0f0f0;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #8b5a2b;
  border-radius: 4rpx;
  transition: width 0.3s;
}

.coupon-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 20rpx;
  background-color: #faf8f5;
  border-radius: 12rpx;
  margin-top: 16rpx;

  .plus {
    font-size: 32rpx;
    color: #8b5a2b;
  }

  text {
    font-size: 28rpx;
    color: #8b5a2b;
  }
}

// 弹窗
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99;
}

.modal {
  width: 680rpx;
  max-height: 80vh;
  background-color: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 2rpx solid #f5f5f5;
    flex-shrink: 0;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }

  &__close {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    text {
      font-size: 40rpx;
      color: #999;
    }
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
  }

  &__footer {
    display: flex;
    border-top: 2rpx solid #f5f5f5;
    flex-shrink: 0;
  }
}

.coupon-modal {
  max-height: 85vh;
}

.modal-btn {
  flex: 1;
  padding: 28rpx;
  text-align: center;

  text {
    font-size: 30rpx;
  }

  &.cancel {
    border-right: 2rpx solid #f5f5f5;

    text {
      color: #666;
    }
  }

  &.confirm {
    text {
      color: #8b5a2b;
      font-weight: 500;
    }
  }
}

// 表单
.form-content {
  padding: 32rpx;
}

.form-section {
  margin-bottom: 32rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.form-item {
  margin-bottom: 20rpx;
}

.form-label {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 12rpx;
  display: block;
}

.form-input {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.form-input-group {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  padding: 0 20rpx;
  height: 80rpx;
  box-sizing: border-box;
  width: 100%;

  .form-input {
    flex: 1;
    min-width: 0;
    background-color: transparent;
    padding: 0 8rpx;
    height: 100%;
    box-sizing: border-box;
  }

  .input-prefix {
    font-size: 26rpx;
    color: #666;
    flex-shrink: 0;
    white-space: nowrap;
    margin-right: 4rpx;
  }

  .input-suffix {
    font-size: 26rpx;
    color: #666;
    flex-shrink: 0;
    white-space: nowrap;
    margin-left: 4rpx;
  }
}

.form-options {
  display: flex;
  gap: 16rpx;
}

.form-option {
  flex: 1;
  padding: 20rpx 12rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  text-align: center;
  border: 2rpx solid transparent;
  box-sizing: border-box;

  text {
    font-size: 26rpx;
    color: #666;
  }

  &.selected {
    background-color: #fef5e7;
    border-color: #8b5a2b;

    text {
      color: #8b5a2b;
      font-weight: 500;
    }
  }
}

.form-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 80rpx;
  padding: 0 24rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  box-sizing: border-box;

  text {
    font-size: 28rpx;
    color: #333;
  }

  .picker-arrow {
    font-size: 28rpx;
    color: #999;
  }
}
</style>
