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
            <text class="overview-value">
              156
              <text class="unit">张</text>
            </text>
            <text class="overview-label">优惠券发放</text>
          </view>
          <view class="overview-item">
            <text class="overview-value">
              89
              <text class="unit">张</text>
            </text>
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

      <view v-if="activeActivities.length === 0" class="empty-wrapper">
        <SsEmpty
          type="default"
          text="暂无进行中的活动"
          hint="创建营销活动吸引更多顾客"
          :show-action="true"
          action-text="去创建活动"
          @action="goToActivity"
        />
      </view>

      <view v-else class="activity-list">
        <view v-for="activity in activeActivities" :key="activity.id" class="activity-card">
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
          <text class="coupon-summary-text">
            当前有效优惠券
            <text class="coupon-count">{{ activeCoupons.length }}</text>
            张
          </text>
        </view>

        <view v-if="activeCoupons.length === 0" class="empty-wrapper-small">
          <SsEmpty type="default" text="暂无有效优惠券" hint="点击右上角创建优惠券" />
        </view>

        <view v-else class="coupon-list">
          <view v-for="coupon in activeCoupons" :key="coupon.id" class="coupon-item">
            <view class="coupon-info">
              <text class="coupon-name">{{ coupon.name }}</text>
              <text class="coupon-rule">{{ coupon.rule }}</text>
            </view>
            <view class="coupon-stats">
              <text class="coupon-issued">
                已领取
                <text class="num">{{ coupon.issuedCount }}</text>
                /{{ coupon.totalCount }}
              </text>
              <view class="progress-bar">
                <view
                  class="progress-fill"
                  :style="{ width: (coupon.issuedCount / coupon.totalCount) * 100 + '%' }"
                ></view>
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
                <input v-model="newCoupon.name" class="form-input" placeholder="请输入优惠券名称" />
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
                <text class="form-label">
                  {{ newCoupon.type === 'percent' ? '折扣率' : '优惠金额' }}
                </text>
                <view class="form-input-group">
                  <text v-if="newCoupon.type !== 'percent'" class="input-prefix">¥</text>
                  <input
                    v-model="newCoupon.value"
                    class="form-input"
                    type="number"
                    :placeholder="newCoupon.type === 'percent' ? '如85表示8.5折' : '请输入金额'"
                  />
                  <text v-if="newCoupon.type === 'percent'" class="input-suffix">%</text>
                </view>
              </view>
              <view class="form-item">
                <text class="form-label">使用门槛</text>
                <view class="form-input-group">
                  <text class="input-prefix">满 ¥</text>
                  <input
                    v-model="newCoupon.minAmount"
                    class="form-input"
                    type="number"
                    placeholder="0"
                  />
                  <text class="input-suffix">可用</text>
                </view>
              </view>
            </view>

            <view class="form-section">
              <text class="form-section-title">发放设置</text>
              <view class="form-item">
                <text class="form-label">发放总量</text>
                <view class="form-input-group">
                  <input
                    v-model="newCoupon.totalCount"
                    class="form-input"
                    type="number"
                    placeholder="100"
                  />
                  <text class="input-suffix">张</text>
                </view>
              </view>
              <view class="form-item">
                <text class="form-label">每人限领</text>
                <view class="form-input-group">
                  <input
                    v-model="newCoupon.limitPerUser"
                    class="form-input"
                    type="number"
                    placeholder="1"
                  />
                  <text class="input-suffix">张</text>
                </view>
              </view>
            </view>

            <view class="form-section">
              <text class="form-section-title">有效期</text>
              <view class="form-item">
                <text class="form-label">开始日期</text>
                <picker
                  mode="date"
                  :value="newCoupon.startDate"
                  @change="e => (newCoupon.startDate = e.detail.value)"
                >
                  <view class="form-picker">
                    <text>{{ newCoupon.startDate || '请选择' }}</text>
                    <text class="picker-arrow">›</text>
                  </view>
                </picker>
              </view>
              <view class="form-item">
                <text class="form-label">结束日期</text>
                <picker
                  mode="date"
                  :value="newCoupon.endDate"
                  @change="e => (newCoupon.endDate = e.detail.value)"
                >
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
import SsEmpty from '@/components/common/Empty/index.vue'

// 类型定义
interface Activity {
  id: string
  name: string
  rule: string
  startDate: string
  endDate: string
  status: string
  orderCount: number
  discountAmount: number
  salesAmount: number
}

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
function viewActivityData(activity: Activity) {
  uni.showToast({ title: `查看${activity.name}数据`, icon: 'none' })
}

function editActivity(activity: Activity) {
  uni.showToast({ title: `编辑${activity.name}`, icon: 'none' })
}

function stopActivity(activity: Activity) {
  uni.showModal({
    title: '确认终止',
    content: `确定要终止"${activity.name}"活动吗？`,
    success: res => {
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
  background-color: $ss-bg-color;
  padding-bottom: 40rpx;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: env(safe-area-inset-top) 32rpx 32rpx;
  padding-top: calc(env(safe-area-inset-top) + 20rpx);
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);

  &__left {
    width: 60rpx;

    .back-icon {
      font-size: 44rpx;
      color: $ss-primary-color;
      font-weight: 500;
    }
  }

  &__title {
    font-size: 36rpx;
    font-weight: 600;
    color: $ss-text-color;
  }

  &__right {
    width: 60rpx;
  }
}

// 功能入口网格
.entry-grid {
  display: flex;
  flex-wrap: wrap;
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  padding: 28rpx;
  margin: 24rpx 32rpx;
  border-radius: $ss-radius-lg;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

.entry-item {
  width: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 0;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }
}

.entry-icon {
  width: 96rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $ss-radius-lg;
  margin-bottom: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(196, 164, 107, 0.15);

  text {
    font-size: 44rpx;
  }

  &.coupon {
    background: linear-gradient(135deg, rgba(196, 164, 107, 0.2) 0%, rgba(196, 164, 107, 0.1) 100%);
  }

  &.activity {
    background: linear-gradient(135deg, rgba(107, 142, 91, 0.2) 0%, rgba(107, 142, 91, 0.1) 100%);
  }

  &.invite {
    background: linear-gradient(135deg, rgba(91, 138, 196, 0.2) 0%, rgba(91, 138, 196, 0.1) 100%);
  }

  &.analysis {
    background: linear-gradient(135deg, rgba(193, 122, 110, 0.2) 0%, rgba(193, 122, 110, 0.1) 100%);
  }
}

.entry-label {
  font-size: 28rpx;
  color: $ss-text-color;
  font-weight: 500;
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
  font-size: 32rpx;
  font-weight: 600;
  color: $ss-text-color;
  display: flex;
  align-items: center;

  &::before {
    content: '';
    width: 6rpx;
    height: 28rpx;
    background: $ss-gradient-primary;
    border-radius: 3rpx;
    margin-right: 16rpx;
  }
}

.section-date {
  font-size: 24rpx;
  color: $ss-text-secondary;
}

.section-action {
  display: flex;
  align-items: center;
  gap: 6rpx;

  text {
    font-size: 26rpx;
    color: $ss-primary-color;
    font-weight: 500;
  }

  .arrow {
    font-size: 28rpx;
  }
}

// 营销概览卡片
.overview-card {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 28rpx;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

.overview-row {
  display: flex;

  &:first-child {
    margin-bottom: 28rpx;
    padding-bottom: 28rpx;
    border-bottom: 1rpx dashed rgba(196, 164, 107, 0.2);
  }
}

.overview-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.overview-value {
  font-size: 44rpx;
  font-weight: 700;
  color: $ss-text-color;

  .unit {
    font-size: 24rpx;
    font-weight: 400;
    color: $ss-text-secondary;
    margin-left: 4rpx;
  }

  &.price {
    color: $ss-primary-color;
  }

  &.highlight {
    color: #d4a574;
  }
}

.overview-label {
  font-size: 24rpx;
  color: $ss-text-secondary;
}

// 空状态
.empty-wrapper {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 48rpx 24rpx;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

// 活动列表
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.activity-card {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 28rpx;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

.activity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.activity-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.activity-icon {
  font-size: 36rpx;
}

.activity-name {
  font-size: 32rpx;
  font-weight: 600;
  color: $ss-text-color;
}

.activity-tag {
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-weight: 500;

  text {
    font-size: 22rpx;
  }

  &.active {
    background: linear-gradient(135deg, rgba(107, 142, 91, 0.15) 0%, rgba(107, 142, 91, 0.1) 100%);

    text {
      color: #6b8e5b;
    }
  }

  &.pending {
    background: linear-gradient(
      135deg,
      rgba(196, 164, 107, 0.15) 0%,
      rgba(196, 164, 107, 0.1) 100%
    );

    text {
      color: $ss-primary-color;
    }
  }

  &.ended,
  &.stopped {
    background: rgba(153, 153, 153, 0.1);

    text {
      color: $ss-text-placeholder;
    }
  }
}

.activity-rule {
  font-size: 30rpx;
  color: $ss-primary-color;
  font-weight: 600;
  margin-bottom: 8rpx;
}

.activity-time {
  font-size: 24rpx;
  color: $ss-text-secondary;
  margin-bottom: 20rpx;
}

.activity-stats {
  display: flex;
  background: linear-gradient(135deg, $ss-bg-cream 0%, rgba(196, 164, 107, 0.1) 100%);
  border-radius: $ss-radius-md;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.stat-label {
  font-size: 22rpx;
  color: $ss-text-secondary;
}

.stat-value {
  font-size: 30rpx;
  font-weight: 700;
  color: $ss-text-color;

  &.highlight {
    color: $ss-primary-color;
  }
}

.activity-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
}

.action-btn {
  padding: 14rpx 28rpx;
  background: $ss-bg-cream;
  border-radius: 32rpx;
  border: 1rpx solid rgba(196, 164, 107, 0.2);
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  text {
    font-size: 24rpx;
    color: $ss-text-secondary;
    font-weight: 500;
  }

  &.danger {
    text {
      color: #c17a6e;
    }
  }
}

// 优惠券概览
.coupon-overview {
  background: linear-gradient(135deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  padding: 28rpx;
  box-shadow: $ss-shadow-sm;
  border: 1rpx solid rgba(196, 164, 107, 0.1);
}

.coupon-summary {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx dashed rgba(196, 164, 107, 0.2);
}

.coupon-icon {
  font-size: 36rpx;
}

.coupon-summary-text {
  font-size: 28rpx;
  color: $ss-text-color;

  .coupon-count {
    font-weight: 700;
    color: $ss-primary-color;
  }
}

.empty-wrapper-small {
  padding: 40rpx 0;
}

.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.coupon-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  background: rgba(196, 164, 107, 0.05);
  border-radius: $ss-radius-md;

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
  color: $ss-text-color;
  font-weight: 600;
  display: block;
  margin-bottom: 8rpx;
}

.coupon-rule {
  font-size: 22rpx;
  color: $ss-text-secondary;
}

.coupon-stats {
  text-align: right;
}

.coupon-issued {
  font-size: 22rpx;
  color: $ss-text-secondary;
  display: block;
  margin-bottom: 10rpx;

  .num {
    color: $ss-primary-color;
    font-weight: 600;
  }
}

.progress-bar {
  width: 120rpx;
  height: 10rpx;
  background: rgba(196, 164, 107, 0.15);
  border-radius: 5rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: $ss-gradient-primary;
  border-radius: 5rpx;
  transition: width 0.3s;
}

.coupon-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 24rpx;
  background: linear-gradient(135deg, $ss-bg-cream 0%, rgba(196, 164, 107, 0.15) 100%);
  border-radius: $ss-radius-md;
  margin-top: 20rpx;
  border: 1rpx dashed rgba(196, 164, 107, 0.3);
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  .plus {
    font-size: 36rpx;
    color: $ss-primary-color;
    font-weight: 300;
  }

  text {
    font-size: 28rpx;
    color: $ss-primary-color;
    font-weight: 500;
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
  background: linear-gradient(180deg, $ss-bg-white 0%, $ss-bg-cream 100%);
  border-radius: $ss-radius-lg;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 1rpx solid rgba(196, 164, 107, 0.15);
    flex-shrink: 0;
    background: $ss-bg-white;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $ss-text-color;
  }

  &__close {
    width: 52rpx;
    height: 52rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(196, 164, 107, 0.1);
    border-radius: 50%;

    text {
      font-size: 36rpx;
      color: $ss-text-secondary;
    }
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
  }

  &__footer {
    display: flex;
    gap: 24rpx;
    padding: 24rpx 32rpx;
    border-top: 1rpx solid rgba(196, 164, 107, 0.1);
    flex-shrink: 0;
    background: $ss-bg-white;
  }
}

.coupon-modal {
  max-height: 85vh;
}

.modal-btn {
  flex: 1;
  padding: 24rpx;
  text-align: center;
  border-radius: 40rpx;
  transition: all 0.2s ease;

  &:active {
    transform: scale(0.98);
  }

  text {
    font-size: 30rpx;
    font-weight: 500;
  }

  &.cancel {
    background: $ss-bg-cream;
    border: 1rpx solid rgba(196, 164, 107, 0.3);

    text {
      color: $ss-text-secondary;
    }
  }

  &.confirm {
    background: $ss-gradient-primary;
    box-shadow: 0 4rpx 16rpx rgba(196, 164, 107, 0.4);

    text {
      color: $ss-text-white;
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
  color: $ss-text-color;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;

  &::before {
    content: '';
    width: 6rpx;
    height: 24rpx;
    background: $ss-gradient-primary;
    border-radius: 3rpx;
    margin-right: 12rpx;
  }
}

.form-item {
  margin-bottom: 20rpx;
}

.form-label {
  font-size: 26rpx;
  color: $ss-text-secondary;
  margin-bottom: 12rpx;
  display: block;
}

.form-input {
  width: 100%;
  height: 84rpx;
  padding: 0 24rpx;
  background: $ss-bg-white;
  border-radius: $ss-radius-md;
  font-size: 28rpx;
  box-sizing: border-box;
  border: 1rpx solid rgba(196, 164, 107, 0.2);
  color: $ss-text-color;
}

.form-input-group {
  display: flex;
  align-items: center;
  background: $ss-bg-white;
  border-radius: $ss-radius-md;
  padding: 0 20rpx;
  height: 84rpx;
  box-sizing: border-box;
  width: 100%;
  border: 1rpx solid rgba(196, 164, 107, 0.2);

  .form-input {
    flex: 1;
    min-width: 0;
    background-color: transparent;
    padding: 0 8rpx;
    height: 100%;
    box-sizing: border-box;
    border: none;
  }

  .input-prefix {
    font-size: 26rpx;
    color: $ss-text-secondary;
    flex-shrink: 0;
    white-space: nowrap;
    margin-right: 4rpx;
  }

  .input-suffix {
    font-size: 26rpx;
    color: $ss-text-secondary;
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
  background: $ss-bg-cream;
  border-radius: $ss-radius-md;
  text-align: center;
  border: 2rpx solid transparent;
  box-sizing: border-box;
  transition: all 0.2s ease;

  text {
    font-size: 26rpx;
    color: $ss-text-secondary;
  }

  &.selected {
    background: linear-gradient(
      135deg,
      rgba(196, 164, 107, 0.15) 0%,
      rgba(196, 164, 107, 0.1) 100%
    );
    border-color: $ss-primary-color;

    text {
      color: $ss-primary-color;
      font-weight: 600;
    }
  }
}

.form-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 84rpx;
  padding: 0 24rpx;
  background: $ss-bg-white;
  border-radius: $ss-radius-md;
  box-sizing: border-box;
  border: 1rpx solid rgba(196, 164, 107, 0.2);

  text {
    font-size: 28rpx;
    color: $ss-text-color;
  }

  .picker-arrow {
    font-size: 28rpx;
    color: $ss-primary-color;
  }
}
</style>
