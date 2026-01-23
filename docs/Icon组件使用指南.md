# Icon 组件使用指南

## 快速开始

### 1. 导入组件

```vue
<script setup>
import Icon from '@/components/common/Icon/index.vue'
</script>
```

### 2. 基础使用

```vue
<template>
  <!-- 显示首页图标 -->
  <Icon name="home" />

  <!-- 显示购物车图标 -->
  <Icon name="cart" />

  <!-- 显示订单图标 -->
  <Icon name="order" />

  <!-- 显示我的图标 -->
  <Icon name="profile" />
</template>
```

---

## 属性配置

### name（必填）

图标名称，可选值：

| 值 | 图标 | 说明 |
|----|------|------|
| `home` | 🏠 | 首页 - 小房子 |
| `cart` | 🛒 | 购物车 - 购物袋 |
| `order` | 📋 | 订单 - 文件清单 |
| `profile` | 👤 | 我的 - 用户头像 |

```vue
<Icon name="home" />
```

### color（可选）

图标颜色，支持任何 CSS 颜色值。

```vue
<!-- 使用十六进制颜色 -->
<Icon name="home" color="#C4A46B" />

<!-- 使用 RGB 颜色 -->
<Icon name="cart" color="rgb(196, 164, 107)" />

<!-- 使用颜色关键字 -->
<Icon name="order" color="red" />
```

**常用颜色：**
```vue
<!-- 焦糖色（主题色） -->
<Icon name="home" color="#C4A46B" />

<!-- 灰色（未激活） -->
<Icon name="home" color="#999999" />

<!-- 深色 -->
<Icon name="home" color="#333333" />
```

### size（可选）

图标大小，默认 `24`（rpx）。

```vue
<!-- 小号图标 -->
<Icon name="home" :size="32" />

<!-- 中号图标 -->
<Icon name="home" :size="44" />

<!-- 大号图标 -->
<Icon name="home" :size="64" />

<!-- 使用字符串 -->
<Icon name="home" size="100rpx" />
```

### strokeWidth（可选）

描边粗细，默认 `1.5`。

```vue
<!-- 细描边 -->
<Icon name="home" :stroke-width="1" />

<!-- 标准描边 -->
<Icon name="home" :stroke-width="1.5" />

<!-- 粗描边 -->
<Icon name="home" :stroke-width="2.5" />
```

---

## 使用场景

### 1. TabBar 图标

```vue
<template>
  <view class="tabbar">
    <Icon
      name="home"
      :color="isActive ? '#C4A46B' : '#999'"
      :size="44"
    />
  </view>
</template>
```

### 2. 按钮图标

```vue
<template>
  <button class="icon-button">
    <Icon name="cart" color="#fff" :size="32" />
    <text>加入购物车</text>
  </button>
</template>

<style>
.icon-button {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
</style>
```

### 3. 列表图标

```vue
<template>
  <view class="list-item">
    <Icon name="order" color="#666" :size="40" />
    <text class="list-text">我的订单</text>
  </view>
</template>
```

### 4. 导航图标

```vue
<template>
  <view class="nav-bar">
    <Icon name="home" color="#333" :size="48" @tap="goHome" />
  </view>
</template>
```

---

## 样式控制

### 水平垂直居中

```vue
<view class="icon-wrapper">
  <Icon name="home" />
</view>

<style>
.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
```

### 图标间距

```vue
<view class="icon-group">
  <Icon name="home" />
  <Icon name="cart" />
  <Icon name="order" />
</view>

<style>
.icon-group {
  display: flex;
  gap: 32rpx;
}
</style>
```

### 图标背景

```vue
<view class="icon-bg">
  <Icon name="home" color="#C4A46B" />
</view>

<style>
.icon-bg {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 50%;
}
</style>
```

---

## 高级用法

### 动态图标

```vue
<template>
  <Icon :name="currentIcon" :color="iconColor" />
</template>

<script setup>
import { ref } from 'vue'

const currentIcon = ref('home')
const iconColor = ref('#C4A46B')

function changeIcon() {
  currentIcon.value = 'cart'
  iconColor.value = '#999'
}
</script>
```

### 图标动画

```vue
<template>
  <view class="icon-animated" @tap="handleTap">
    <Icon name="home" color="#C4A46B" />
  </view>
</template>

<style>
.icon-animated {
  transition: transform 0.3s;
}

.icon-animated:active {
  transform: scale(1.2);
}
</style>
```

### 图标组合

```vue
<template>
  <view class="icon-combo">
    <Icon name="cart" color="#C4A46B" :size="48" />
    <view class="badge">3</view>
  </view>
</template>

<style>
.icon-combo {
  position: relative;
}

.badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 32rpx;
  height: 32rpx;
  background-color: #ff4d4f;
  color: #fff;
  border-radius: 50%;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
```

---

## 图标一览

```vue
<template>
  <view class="icon-preview">
    <view class="icon-item">
      <Icon name="home" :size="64" />
      <text>home</text>
    </view>

    <view class="icon-item">
      <Icon name="cart" :size="64" />
      <text>cart</text>
    </view>

    <view class="icon-item">
      <Icon name="order" :size="64" />
      <text>order</text>
    </view>

    <view class="icon-item">
      <Icon name="profile" :size="64" />
      <text>profile</text>
    </view>
  </view>
</template>

<style>
.icon-preview {
  display: flex;
  gap: 32rpx;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
</style>
```

---

## 添加新图标

### 步骤1：获取 SVG Path

从设计工具（Figma、Sketch）或在线工具获取 SVG path：

```html
<!-- 原始 SVG -->
<svg viewBox="0 0 24 24">
  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
</svg>
```

### 步骤2：添加到 icons.ts

```typescript
// src/components/common/Icon/icons.ts

export const icons = {
  // ... 现有图标

  shield: {
    viewBox: '0 0 24 24',
    path: 'M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z'
  }
}
```

### 步骤3：使用新图标

```vue
<Icon name="shield" color="#52c41a" />
```

---

## 常见问题

### Q1: 图标不显示？

检查：
1. 是否正确导入组件
2. name 属性是否正确
3. 是否有样式冲突

### Q2: 图标颜色不对？

确保：
1. color 属性值正确
2. 没有被父元素样式覆盖
3. SVG 使用 stroke 而非 fill

### Q3: 图标大小不对？

注意：
1. size 单位是 rpx
2. 可以使用字符串如 "48rpx"
3. 检查父元素是否限制了大小

### Q4: 如何调整图标粗细？

使用 `stroke-width` 属性：
```vue
<Icon name="home" :stroke-width="2" />
```

---

## 性能建议

1. **避免频繁切换**
   - 图标频繁切换会触发重新渲染
   - 考虑使用 CSS 显示/隐藏

2. **合理使用大小**
   - 不要使用过大的尺寸
   - 推荐范围：24-64rpx

3. **颜色缓存**
   - 将常用颜色定义为常量
   - 避免动态计算颜色

4. **SVG 优化**
   - Path 尽量简化
   - 避免过于复杂的图标
