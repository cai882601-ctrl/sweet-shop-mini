# 设计参考资料

本目录包含用于页面重构的设计参考图片。

## 设计参考图片

### 首页设计
- `ref-home-1.png` - 首页顶部设计参考（手绘背景、品牌形象）
- `ref-home-2.png` - 首页整体布局参考（快捷入口、日期选择、商品列表）

### 其他页面
- `ref-menu.png` - 菜单页面设计参考
- `ref-orders.png` - 订单页面设计参考
- `ref-profile.png` - 个人中心设计参考

## 设计风格要点

### 视觉风格
- 手绘插画背景营造沉浸式氛围
- 温暖的奶油色+焦糖棕配色
- 可爱的品牌IP形象（小象）融入各页面
- 圆角卡片、柔和阴影、精致细节

### 配色方案
```scss
$cream-light: #FDF8F3;    // 页面背景
$cream: #F5EDE4;          // 卡片背景
$caramel: #C4A46B;        // 主色调
$caramel-light: #E8D5B7;  // 浅焦糖
$chocolate: #5D4037;      // 强调色
```

### 设计规范
- 页面背景：奶油色而非纯白
- 卡片圆角：24rpx
- 卡片阴影：0 4rpx 16rpx rgba(0,0,0,0.06)
- 按钮圆角：32rpx（主按钮）或 16rpx（次按钮）

### 空状态处理
- 使用品牌插画而非通用图标
- 结合小象表情包传递情感
- 温暖、友好的文案提示

## 品牌资产

品牌素材位于：`src/static/images/brand/`
- `elephant-mascot.png` - 小象吉祥物
- `elephant-kitchen-scene.png` - 小象厨房场景
- `elephant-emotions.png` - 小象表情包
