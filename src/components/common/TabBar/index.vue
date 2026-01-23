<template>
  <view class="ss-tabbar" :style="{ paddingBottom: safeAreaBottom }">
    <view
      v-for="item in tabs"
      :key="item.path"
      class="tabbar-item"
      :class="{ active: current === item.path }"
      @tap="handleSwitch(item)"
    >
      <Icon :name="item.icon" :color="isActive(item.path) ? activeColor : normalColor" :size="44" />
      <text class="tabbar-text">{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/common/Icon/index.vue'
import type { IconName } from '@/components/common/Icon/icons'

interface TabItem {
  path: string
  text: string
  icon: IconName
}

interface Props {
  current: string
}

const props = defineProps<Props>()

// 颜色配置
const normalColor = '#999999'
const activeColor = '#C4A46B'

// 底部安全区域
const safeAreaBottom = computed(() => {
  const { safeAreaInsets } = uni.getSystemInfoSync()
  return safeAreaInsets?.bottom ? `${safeAreaInsets.bottom}px` : '0px'
})

// TabBar配置
const tabs: TabItem[] = [
  {
    path: '/pages/index/index',
    text: '首页',
    icon: 'home'
  },
  {
    path: '/pages/cart/index',
    text: '购物车',
    icon: 'cart'
  },
  {
    path: '/pages/order/index',
    text: '订单',
    icon: 'order'
  },
  {
    path: '/pages/my/index',
    text: '我的',
    icon: 'profile'
  }
]

// 判断是否激活
function isActive(path: string): boolean {
  return props.current === path
}

// 切换Tab
function handleSwitch(item: TabItem) {
  if (props.current === item.path) return

  uni.switchTab({
    url: item.path
  })
}
</script>

<style lang="scss" scoped>
.ss-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  background-color: #fff;
  border-top: 1rpx solid #f0f0f0;
  box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.05);

  .tabbar-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8rpx 0;
    transition: all 0.3s;

    &:active {
      opacity: 0.7;
    }

    .tabbar-text {
      font-size: 20rpx;
      color: #999;
      margin-top: 4rpx;
      transition: all 0.3s;
    }

    &.active {
      .tabbar-text {
        color: #c4a46b;
        font-weight: 500;
      }
    }
  }
}
</style>
