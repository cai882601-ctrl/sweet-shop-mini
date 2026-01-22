<template>
  <view class="page">
    <view class="header">
      <view class="header__left" @tap="goBack">
        <text class="back-icon">‹</text>
      </view>
      <text class="header__title">数据统计</text>
      <view class="header__right"></view>
    </view>

    <!-- 时间筛选 -->
    <view class="time-filter">
      <view
        v-for="item in timeOptions"
        :key="item.value"
        class="time-option"
        :class="{ active: selectedTime === item.value }"
        @tap="selectTime(item.value)"
      >
        <text>{{ item.label }}</text>
      </view>
    </view>

    <!-- 自定义日期范围 -->
    <view v-if="selectedTime === 'custom'" class="custom-date">
      <picker mode="date" :value="customStartDate" @change="e => customStartDate = e.detail.value">
        <view class="date-picker">
          <text>{{ customStartDate || '开始日期' }}</text>
        </view>
      </picker>
      <text class="date-separator">至</text>
      <picker mode="date" :value="customEndDate" @change="e => customEndDate = e.detail.value">
        <view class="date-picker">
          <text>{{ customEndDate || '结束日期' }}</text>
        </view>
      </picker>
    </view>

    <scroll-view class="content" scroll-y>
      <!-- 核心指标卡片 -->
      <view class="section">
        <view class="stats-grid">
          <view class="stat-card">
            <text class="stat-label">销售额</text>
            <text class="stat-value price">¥{{ formatNumber(stats.salesAmount) }}</text>
            <view class="stat-compare" :class="{ up: stats.salesCompare >= 0, down: stats.salesCompare < 0 }">
              <text>{{ stats.salesCompare >= 0 ? '↑' : '↓' }}{{ Math.abs(stats.salesCompare) }}%</text>
              <text class="compare-label">较上期</text>
            </view>
          </view>
          <view class="stat-card">
            <text class="stat-label">订单数</text>
            <text class="stat-value">{{ stats.orderCount }}</text>
            <view class="stat-compare" :class="{ up: stats.orderCompare >= 0, down: stats.orderCompare < 0 }">
              <text>{{ stats.orderCompare >= 0 ? '↑' : '↓' }}{{ Math.abs(stats.orderCompare) }}%</text>
              <text class="compare-label">较上期</text>
            </view>
          </view>
          <view class="stat-card">
            <text class="stat-label">客单价</text>
            <text class="stat-value price">¥{{ stats.avgOrderAmount }}</text>
            <view class="stat-compare" :class="{ up: stats.avgCompare >= 0, down: stats.avgCompare < 0 }">
              <text>{{ stats.avgCompare >= 0 ? '↑' : '↓' }}{{ Math.abs(stats.avgCompare) }}%</text>
              <text class="compare-label">较上期</text>
            </view>
          </view>
          <view class="stat-card">
            <text class="stat-label">新增用户</text>
            <text class="stat-value">{{ stats.newUsers }}</text>
            <view class="stat-compare" :class="{ up: stats.userCompare >= 0, down: stats.userCompare < 0 }">
              <text>{{ stats.userCompare >= 0 ? '↑' : '↓' }}{{ Math.abs(stats.userCompare) }}%</text>
              <text class="compare-label">较上期</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 销售趋势图 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">销售趋势</text>
          <view class="chart-tabs">
            <view
              class="chart-tab"
              :class="{ active: chartType === 'sales' }"
              @tap="chartType = 'sales'"
            >
              <text>销售额</text>
            </view>
            <view
              class="chart-tab"
              :class="{ active: chartType === 'orders' }"
              @tap="chartType = 'orders'"
            >
              <text>订单数</text>
            </view>
          </view>
        </view>
        <view class="chart-card">
          <!-- 简化折线图 - 使用柱状表示 -->
          <view class="simple-chart">
            <view class="chart-y-axis">
              <text>{{ chartType === 'sales' ? '¥' + getMaxValue() : getMaxValue() }}</text>
              <text>{{ chartType === 'sales' ? '¥' + Math.round(getMaxValue() / 2) : Math.round(getMaxValue() / 2) }}</text>
              <text>0</text>
            </view>
            <view class="chart-bars">
              <view
                v-for="(item, index) in trendData"
                :key="index"
                class="chart-bar-wrapper"
                @tap="selectBar(index)"
              >
                <view class="bar-value" v-if="selectedBarIndex === index">
                  <text>{{ chartType === 'sales' ? '¥' + item.salesAmount : item.orderCount }}</text>
                </view>
                <view
                  class="chart-bar"
                  :class="{ active: selectedBarIndex === index }"
                  :style="{ height: getBarHeight(item) + '%' }"
                ></view>
                <text class="bar-label">{{ item.dateLabel }}</text>
              </view>
            </view>
          </view>
          <!-- 图表说明 -->
          <view class="chart-summary">
            <text class="summary-label">{{ chartType === 'sales' ? '总销售额' : '总订单数' }}</text>
            <text class="summary-value">{{ chartType === 'sales' ? '¥' + getTotalSales() : getTotalOrders() }}</text>
          </view>
        </view>
      </view>

      <!-- 商品排行 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">商品排行 TOP5</text>
          <view class="section-action" @tap="goToProductStats">
            <text>查看更多</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="rank-card">
          <view
            v-for="(product, index) in productRank"
            :key="product.id"
            class="rank-item"
          >
            <view class="rank-index" :class="'rank-' + (index + 1)">
              <text>{{ index + 1 }}</text>
            </view>
            <image class="rank-image" :src="product.image" mode="aspectFill" />
            <view class="rank-info">
              <text class="rank-name">{{ product.name }}</text>
              <text class="rank-detail">销量 {{ product.sales }} 件</text>
            </view>
            <text class="rank-amount">¥{{ formatNumber(product.amount) }}</text>
          </view>
        </view>
      </view>

      <!-- 用户分析 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">用户分析</text>
          <view class="section-action" @tap="goToUserStats">
            <text>查看更多</text>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="user-card">
          <view class="user-stats-row">
            <view class="user-stat-item">
              <text class="user-stat-value">{{ userStats.totalUsers }}</text>
              <text class="user-stat-label">累计用户</text>
            </view>
            <view class="user-stat-divider"></view>
            <view class="user-stat-item">
              <text class="user-stat-value">{{ userStats.activeUsers }}</text>
              <text class="user-stat-label">活跃用户</text>
            </view>
            <view class="user-stat-divider"></view>
            <view class="user-stat-item">
              <text class="user-stat-value">{{ userStats.paidUsers }}</text>
              <text class="user-stat-label">付费用户</text>
            </view>
            <view class="user-stat-divider"></view>
            <view class="user-stat-item">
              <text class="user-stat-value">{{ userStats.repeatRate }}%</text>
              <text class="user-stat-label">复购率</text>
            </view>
          </view>

          <view class="member-section">
            <text class="member-title">会员分布</text>
            <view class="member-list">
              <view
                v-for="member in memberDistribution"
                :key="member.level"
                class="member-item"
              >
                <view class="member-info">
                  <view class="member-dot" :style="{ backgroundColor: member.color }"></view>
                  <text class="member-name">{{ member.name }}</text>
                  <text class="member-count">{{ member.count }}人</text>
                </view>
                <view class="member-bar-wrapper">
                  <view
                    class="member-bar"
                    :style="{ width: member.percent + '%', backgroundColor: member.color }"
                  ></view>
                </view>
                <text class="member-percent">{{ member.percent }}%</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部间距 -->
      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

// 时间筛选选项
const timeOptions = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '自定义', value: 'custom' }
]

const selectedTime = ref('today')
const customStartDate = ref('')
const customEndDate = ref('')
const chartType = ref('sales')
const selectedBarIndex = ref(6) // 默认选中最后一天（今日）

// 选择时间
function selectTime(value: string) {
  selectedTime.value = value
}

// Mock数据 - 核心指标
const stats = ref({
  salesAmount: 12580,
  orderCount: 86,
  avgOrderAmount: 146,
  newUsers: 28,
  salesCompare: 18,
  orderCompare: 12,
  avgCompare: -3, // 客单价略有下降
  userCompare: 22
})

// Mock数据 - 趋势数据
const trendData = ref([
  { date: '2026-01-15', dateLabel: '1/15', salesAmount: 1580, orderCount: 12 },
  { date: '2026-01-16', dateLabel: '1/16', salesAmount: 2100, orderCount: 15 },
  { date: '2026-01-17', dateLabel: '1/17', salesAmount: 1850, orderCount: 13 },
  { date: '2026-01-18', dateLabel: '1/18', salesAmount: 2400, orderCount: 18 },
  { date: '2026-01-19', dateLabel: '1/19', salesAmount: 1960, orderCount: 14 },
  { date: '2026-01-20', dateLabel: '1/20', salesAmount: 2890, orderCount: 21 },
  { date: '2026-01-21', dateLabel: '今日', salesAmount: 1800, orderCount: 13 }
])

// Mock数据 - 商品排行
const productRank = ref([
  { id: '1', name: '葡式蛋挞(6个装)', image: '/static/images/products/egg-tart.jpg', sales: 68, amount: 3264 },
  { id: '2', name: '原味拿破仑', image: '/static/images/products/napoleon.jpg', sales: 45, amount: 1710 },
  { id: '3', name: '原味可颂', image: '/static/images/products/croissant.jpg', sales: 38, amount: 570 },
  { id: '4', name: '草莓千层', image: '/static/images/products/strawberry-cake.jpg', sales: 32, amount: 1280 },
  { id: '5', name: '巧克力慕斯', image: '/static/images/products/chocolate-mousse.jpg', sales: 28, amount: 1120 }
])

// Mock数据 - 用户统计
const userStats = ref({
  totalUsers: 580,
  activeUsers: 128,
  paidUsers: 256,
  repeatUsers: 89,
  repeatRate: 34.8
})

// Mock数据 - 会员分布
const memberDistribution = ref([
  { level: 'normal', name: '普通会员', count: 378, percent: 65, color: '#e0e0e0' },
  { level: 'silver', name: '银卡会员', count: 145, percent: 25, color: '#c0c0c0' },
  { level: 'gold', name: '金卡会员', count: 46, percent: 8, color: '#ffd700' },
  { level: 'black', name: '黑卡会员', count: 11, percent: 2, color: '#333333' }
])

// 格式化数字
function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toLocaleString()
}

// 获取最大值
function getMaxValue(): number {
  if (chartType.value === 'sales') {
    return Math.max(...trendData.value.map(item => item.salesAmount))
  }
  return Math.max(...trendData.value.map(item => item.orderCount))
}

// 获取柱状图高度百分比
function getBarHeight(item: any): number {
  const maxValue = getMaxValue()
  if (maxValue === 0) return 0
  const value = chartType.value === 'sales' ? item.salesAmount : item.orderCount
  return (value / maxValue) * 100
}

// 选择柱状图
function selectBar(index: number) {
  selectedBarIndex.value = index
}

// 获取总销售额
function getTotalSales(): string {
  const total = trendData.value.reduce((sum, item) => sum + item.salesAmount, 0)
  return formatNumber(total)
}

// 获取总订单数
function getTotalOrders(): number {
  return trendData.value.reduce((sum, item) => sum + item.orderCount, 0)
}

// 导航
function goBack() {
  uni.navigateBack()
}

function goToProductStats() {
  uni.showToast({ title: '商品分析', icon: 'none' })
}

function goToUserStats() {
  uni.showToast({ title: '用户分析', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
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

// 时间筛选
.time-filter {
  display: flex;
  padding: 24rpx 32rpx;
  background-color: #fff;
  gap: 16rpx;
}

.time-option {
  flex: 1;
  padding: 16rpx 0;
  text-align: center;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  transition: all 0.2s;

  text {
    font-size: 26rpx;
    color: #666;
  }

  &.active {
    background-color: #8b5a2b;

    text {
      color: #fff;
    }
  }
}

// 自定义日期
.custom-date {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 32rpx 24rpx;
  background-color: #fff;
  gap: 16rpx;
}

.date-picker {
  padding: 16rpx 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;

  text {
    font-size: 26rpx;
    color: #333;
  }
}

.date-separator {
  font-size: 26rpx;
  color: #999;
}

// 内容区
.content {
  flex: 1;
  overflow-y: auto;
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

// 核心指标网格
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20rpx;
}

.stat-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-bottom: 12rpx;
}

.stat-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
  display: block;
  margin-bottom: 12rpx;

  &.price {
    color: #8b5a2b;
  }
}

.stat-compare {
  display: flex;
  align-items: center;
  gap: 8rpx;

  text {
    font-size: 24rpx;
  }

  &.up {
    text {
      color: #27ae60;
    }
  }

  &.down {
    text {
      color: #e74c3c;
    }
  }

  .compare-label {
    color: #999 !important;
  }
}

// 图表切换
.chart-tabs {
  display: flex;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  padding: 4rpx;
}

.chart-tab {
  padding: 10rpx 20rpx;
  border-radius: 6rpx;

  text {
    font-size: 24rpx;
    color: #666;
  }

  &.active {
    background-color: #fff;

    text {
      color: #8b5a2b;
      font-weight: 500;
    }
  }
}

// 图表卡片
.chart-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  position: relative;
}

// 简化图表
.simple-chart {
  display: flex;
  height: 300rpx;
  position: relative;
}

.chart-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 80rpx;
  padding-right: 16rpx;

  text {
    font-size: 20rpx;
    color: #999;
    text-align: right;
  }
}

.chart-bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  border-left: 2rpx solid #f0f0f0;
  border-bottom: 2rpx solid #f0f0f0;
  padding: 0 8rpx;
  position: relative;
}

.chart-bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  justify-content: flex-end;
  position: relative;
  padding-top: 60rpx;
}

.chart-bar {
  width: 32rpx;
  background: linear-gradient(180deg, #d4a574 0%, #e8cdb5 100%);
  border-radius: 6rpx 6rpx 0 0;
  min-height: 8rpx;
  transition: all 0.3s ease;

  &.active {
    background: linear-gradient(180deg, #8b5a2b 0%, #d4a574 100%);
    width: 36rpx;
  }
}

.bar-value {
  position: absolute;
  top: -8rpx;
  left: 50%;
  transform: translateX(-50%);
  background-color: #8b5a2b;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  white-space: nowrap;
  z-index: 10;

  text {
    font-size: 22rpx;
    color: #fff;
    font-weight: 500;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -10rpx;
    left: 50%;
    transform: translateX(-50%);
    border: 10rpx solid transparent;
    border-top-color: #8b5a2b;
  }
}

.bar-label {
  font-size: 20rpx;
  color: #999;
  margin-top: 12rpx;
}

// 图表汇总
.chart-summary {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #f5f5f5;
}

.summary-label {
  font-size: 24rpx;
  color: #999;
}

.summary-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #8b5a2b;
}

// 商品排行
.rank-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 16rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 2rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.rank-index {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  margin-right: 16rpx;
  background-color: #f5f5f5;

  text {
    font-size: 24rpx;
    font-weight: 600;
    color: #999;
  }

  &.rank-1 {
    background-color: #ffd700;

    text {
      color: #fff;
    }
  }

  &.rank-2 {
    background-color: #c0c0c0;

    text {
      color: #fff;
    }
  }

  &.rank-3 {
    background-color: #cd7f32;

    text {
      color: #fff;
    }
  }
}

.rank-image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  background-color: #f5f5f5;
  margin-right: 16rpx;
}

.rank-info {
  flex: 1;
  min-width: 0;
}

.rank-name {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 6rpx;
}

.rank-detail {
  font-size: 24rpx;
  color: #999;
}

.rank-amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #8b5a2b;
  margin-left: 16rpx;
}

// 用户分析卡片
.user-card {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.user-stats-row {
  display: flex;
  align-items: center;
  padding-bottom: 24rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.user-stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.user-stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.user-stat-label {
  font-size: 22rpx;
  color: #999;
}

.user-stat-divider {
  width: 2rpx;
  height: 60rpx;
  background-color: #f0f0f0;
}

// 会员分布
.member-section {
  padding-top: 24rpx;
}

.member-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

.member-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.member-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
  width: 180rpx;
  flex-shrink: 0;
}

.member-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
}

.member-name {
  font-size: 24rpx;
  color: #666;
}

.member-count {
  font-size: 22rpx;
  color: #999;
}

.member-bar-wrapper {
  flex: 1;
  height: 16rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  overflow: hidden;
}

.member-bar {
  height: 100%;
  border-radius: 8rpx;
  transition: width 0.3s ease;
}

.member-percent {
  width: 60rpx;
  font-size: 24rpx;
  color: #666;
  text-align: right;
}

// 底部间距
.bottom-space {
  height: 40rpx;
}
</style>
