<template>
  <view class="ss-empty">
    <view class="ss-empty__icon">
      <image
        v-if="useElephant"
        class="ss-empty__elephant"
        :class="`ss-empty__elephant--${elephantEmotion}`"
        src="/static/images/brand/elephant-emotions.png"
        mode="aspectFit"
      />
      <text v-else class="ss-empty__emoji">{{ emojiMap[type] }}</text>
    </view>
    <text class="ss-empty__text">{{ displayText }}</text>
    <text v-if="hint" class="ss-empty__hint">{{ hint }}</text>
    <view v-if="showAction" class="ss-empty__action">
      <button class="ss-empty__btn" @tap="handleAction">
        {{ actionText }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ElephantEmotion = 'cooking' | 'waving' | 'thinking' | 'celebrating'

interface Props {
  /** 空状态类型 */
  type?: 'default' | 'cart' | 'order' | 'search' | 'network' | 'favorite'
  /** 提示文字 */
  text?: string
  /** 辅助提示 */
  hint?: string
  /** 是否显示操作按钮 */
  showAction?: boolean
  /** 操作按钮文字 */
  actionText?: string
  /** 是否使用小象表情（默认true）*/
  useElephant?: boolean
  /** 小象表情类型 */
  elephantEmotion?: ElephantEmotion
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  showAction: false,
  actionText: '去看看',
  useElephant: true
})

const emit = defineEmits<{
  (e: 'action'): void
}>()

// emoji 图标映射（备用）
const emojiMap: Record<string, string> = {
  default: '📭',
  cart: '🛒',
  order: '📋',
  search: '🔍',
  network: '📡',
  favorite: '⭐'
}

// 默认提示文字映射
const textMap: Record<string, string> = {
  default: '暂无数据',
  cart: '还没有添加商品哦',
  order: '还没有订单记录',
  search: '没有找到相关商品',
  network: '网络连接失败',
  favorite: '还没有收藏商品'
}

// 小象表情映射
const elephantEmotionMap: Record<string, ElephantEmotion> = {
  default: 'thinking',
  cart: 'waving', // 期待/招手
  order: 'thinking', // 思考
  search: 'thinking', // 思考
  network: 'thinking',
  favorite: 'waving' // 招手
}

// 显示的文字
const displayText = computed(() => props.text || textMap[props.type])

// 计算小象表情类型
const elephantEmotion = computed(() => {
  return props.elephantEmotion || elephantEmotionMap[props.type]
})

function handleAction() {
  emit('action')
}
</script>

<style lang="scss" scoped>
.ss-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;

  &__icon {
    margin-bottom: 32rpx;
  }

  // 小象表情图片
  &__elephant {
    width: 220rpx;
    height: 220rpx;
    background-image: url('/static/images/brand/elephant-emotions.png');
    background-size: 200% 200%;
    background-repeat: no-repeat;

    // 4个表情位置（2x2网格）
    &--cooking {
      background-position: 0% 0%; // 左上：做饭
    }

    &--waving {
      background-position: 100% 0%; // 右上：招手
    }

    &--thinking {
      background-position: 0% 100%; // 左下：思考
    }

    &--celebrating {
      background-position: 100% 100%; // 右下：庆祝
    }
  }

  // emoji图标（备用）
  &__emoji {
    font-size: 120rpx;
    line-height: 1;
    opacity: 0.6;
  }

  &__text {
    font-size: $ss-font-lg;
    color: $ss-text-secondary;
    margin-bottom: 12rpx;
    font-weight: 500;
  }

  &__hint {
    font-size: $ss-font-sm;
    color: $ss-text-tertiary;
    margin-bottom: 24rpx;
    text-align: center;
    line-height: 1.6;
  }

  &__action {
    margin-top: 24rpx;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 48rpx;
    height: 72rpx;
    font-size: $ss-font-base;
    color: $ss-text-white;
    background-color: $ss-primary-color;
    border-radius: $ss-radius-xl;
    border: none;
    font-weight: 500;
    transition: all 0.3s;

    &:active {
      opacity: 0.8;
      transform: scale(0.98);
    }

    &::after {
      border: none;
    }
  }
}
</style>
