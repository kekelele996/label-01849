# 设计规范文档 - MelodyFlow

> 版本: 1.0  
> 风格参考: 网易云音乐  
> 创建日期: 2026-02-06

---

## 1. 设计理念

### 1.1 核心风格
- **沉浸感**: 深色背景为主，营造专注的音乐聆听氛围
- **活力感**: 红色主色调传递热情与活力
- **现代感**: 圆角设计、毛玻璃效果、流畅动画
- **黑胶情怀**: 唱片旋转动画致敬经典

### 1.2 设计原则
1. **内容优先** - 音乐信息清晰可读
2. **操作便捷** - 常用功能触手可及
3. **视觉层次** - 主次分明的信息架构
4. **反馈及时** - 交互状态明确可见

---

## 2. 调色板

### 2.1 主色系 (Primary)

| 名称 | 色值 | 用途 |
|------|------|------|
| Primary | `#EC4141` | 主操作、强调元素、播放按钮 |
| Primary Hover | `#F25555` | 主色悬停状态 |
| Primary Light | `rgba(236, 65, 65, 0.15)` | 选中背景、轻量强调 |

### 2.2 深色模式 (Dark Theme - 默认)

| 名称 | 色值 | 用途 |
|------|------|------|
| Background | `#121212` | 页面主背景 |
| Surface | `#1A1A1A` | 卡片、侧边栏背景 |
| Surface Elevated | `#242424` | 悬浮卡片、弹窗背景 |
| Border | `#2A2A2A` | 分隔线、边框 |
| Text Primary | `#FFFFFF` | 主要文字 |
| Text Secondary | `#B3B3B3` | 次要文字、描述 |
| Text Tertiary | `#727272` | 占位符、禁用文字 |

### 2.3 浅色模式 (Light Theme)

| 名称 | 色值 | 用途 |
|------|------|------|
| Background | `#F5F5F5` | 页面主背景 |
| Surface | `#FFFFFF` | 卡片、侧边栏背景 |
| Surface Elevated | `#FFFFFF` | 悬浮卡片、弹窗背景 |
| Border | `#E5E5E5` | 分隔线、边框 |
| Text Primary | `#121212` | 主要文字 |
| Text Secondary | `#666666` | 次要文字、描述 |
| Text Tertiary | `#999999` | 占位符、禁用文字 |

### 2.4 功能色

| 名称 | 色值 | 用途 |
|------|------|------|
| Success | `#1DB954` | 成功状态、正在播放 |
| Warning | `#F5A623` | 警告提示 |
| Error | `#E53935` | 错误状态 |
| Info | `#2196F3` | 信息提示 |

### 2.5 渐变

```css
/* 主题渐变 - 用于特色区域 */
--gradient-primary: linear-gradient(135deg, #EC4141 0%, #D63031 100%);

/* 封面渐变遮罩 */
--gradient-cover: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.8) 100%);

/* 播放器栏渐变 */
--gradient-player: linear-gradient(180deg, rgba(18,18,18,0) 0%, rgba(18,18,18,1) 100%);
```

---

## 3. 字体排版

### 3.1 字体家族

```css
--font-sans: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", 
             -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: "SF Mono", "Fira Code", Consolas, monospace;
```

### 3.2 字体大小

| 名称 | 大小 | 行高 | 用途 |
|------|------|------|------|
| Display | 32px | 1.2 | 页面大标题 |
| Heading 1 | 24px | 1.3 | 区域标题 |
| Heading 2 | 20px | 1.4 | 卡片标题 |
| Heading 3 | 16px | 1.4 | 列表项标题 |
| Body | 14px | 1.5 | 正文内容 |
| Caption | 12px | 1.5 | 辅助说明 |
| Tiny | 10px | 1.4 | 标签、徽章 |

### 3.3 字重

| 名称 | 字重 | 用途 |
|------|------|------|
| Regular | 400 | 正文 |
| Medium | 500 | 次要标题、按钮 |
| Semibold | 600 | 标题、强调 |
| Bold | 700 | 大标题 |

---

## 4. 间距系统

基于 4px 网格系统：

| 名称 | 大小 | 用途 |
|------|------|------|
| xs | 4px | 紧凑元素间距 |
| sm | 8px | 相关元素间距 |
| md | 12px | 默认内边距 |
| lg | 16px | 区块间距 |
| xl | 24px | 大区块间距 |
| 2xl | 32px | 页面边距 |
| 3xl | 48px | 区域分隔 |

---

## 5. 圆角规范

| 名称 | 大小 | 用途 |
|------|------|------|
| none | 0 | 无圆角 |
| sm | 4px | 小型元素 |
| md | 8px | 按钮、输入框 |
| lg | 12px | 卡片 |
| xl | 16px | 大卡片、弹窗 |
| 2xl | 24px | 特色卡片 |
| full | 9999px | 圆形按钮、头像、标签 |

---

## 6. 阴影效果

```css
/* 深色模式阴影 */
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.6);

/* 主色光晕 */
--shadow-primary: 0 4px 14px rgba(236, 65, 65, 0.4);

/* 封面悬浮阴影 */
--shadow-cover: 0 8px 24px rgba(0, 0, 0, 0.5);
```

---

## 7. 组件规范

### 7.1 按钮 (Button)

#### 主要按钮 (Primary)
```
背景: #EC4141
文字: #FFFFFF
圆角: 9999px (全圆角胶囊形)
内边距: 12px 24px
悬停: 背景 #F25555, 轻微放大 scale(1.02)
按下: 背景 #D63031, 缩小 scale(0.98)
```

#### 次要按钮 (Secondary)
```
背景: transparent
边框: 1px solid #2A2A2A
文字: #FFFFFF
悬停: 背景 rgba(255,255,255,0.1)
```

#### 图标按钮 (Icon)
```
尺寸: 36px x 36px / 40px x 40px
圆角: 50%
背景: transparent
悬停: 背景 rgba(255,255,255,0.1)
```

### 7.2 输入框 (Input)

```
背景: #242424 (深色) / #F0F0F0 (浅色)
边框: none
圆角: 9999px (搜索框) / 8px (普通输入)
内边距: 10px 16px
聚焦: 环形边框 2px solid #EC4141
占位符: #727272
```

### 7.3 卡片 (Card)

```
背景: #1A1A1A
圆角: 12px
内边距: 16px
悬停: 背景 #242424, 轻微上浮 translateY(-2px)
过渡: all 0.2s ease
```

### 7.4 滑块 (Slider)

#### 进度条
```
轨道高度: 4px (默认) / 6px (悬停)
轨道颜色: #2A2A2A
已播放颜色: #EC4141
圆角: 9999px
```

#### 滑块把手
```
尺寸: 12px
颜色: #FFFFFF
阴影: 0 2px 4px rgba(0,0,0,0.3)
显示: 悬停时显示
```

### 7.5 列表项 (List Item)

```
高度: 56px
内边距: 0 16px
圆角: 8px
悬停: 背景 rgba(255,255,255,0.05)
选中/播放中: 背景 rgba(236,65,65,0.1), 左侧 3px 红色边框
```

---

## 8. 布局规范

### 8.1 整体布局

```
┌─────────────────────────────────────────────────────────┐
│  Header (56px)                                          │
│  Logo | Search Bar | Theme Toggle | User               │
├────────────┬────────────────────────────────────────────┤
│            │                                            │
│  Sidebar   │  Main Content                              │
│  (240px)   │  - 动态内容区                               │
│            │  - 可滚动                                   │
│            │                                            │
├────────────┴────────────────────────────────────────────┤
│  Player Bar (80px)                                      │
│  Track Info | Controls | Progress | Volume              │
└─────────────────────────────────────────────────────────┘
```

### 8.2 响应式断点

| 断点 | 宽度 | 布局变化 |
|------|------|----------|
| Mobile | < 640px | 隐藏侧边栏，底部导航 |
| Tablet | 640px - 1024px | 侧边栏折叠为图标 |
| Desktop | > 1024px | 完整布局 |

### 8.3 播放器栏 (Player Bar)

```
┌─────────────────────────────────────────────────────────┐
│ ┌──────┐                                                │
│ │ Cover│  Title        ◀◀  ▶/❚❚  ▶▶        🔀 🔁      │
│ │ 56x56│  Artist       ────●────────  0:00/3:45        │
│ └──────┘                                    🔊 ───●─   │
└─────────────────────────────────────────────────────────┘

高度: 80px (桌面) / 64px (移动)
背景: #1A1A1A + 顶部 1px 边框
毛玻璃效果: backdrop-filter: blur(10px)
```

### 8.4 侧边栏 (Sidebar)

```
宽度: 240px (展开) / 72px (折叠)
背景: #121212
分组间距: 24px
导航项:
  - 高度: 40px
  - 图标: 20px
  - 圆角: 8px
  - 激活状态: 红色文字 + 左侧红色指示条
```

---

## 9. 图标规范

### 9.1 图标尺寸

| 场景 | 尺寸 |
|------|------|
| 导航图标 | 20px |
| 按钮内图标 | 16px - 20px |
| 播放控制 | 24px |
| 播放/暂停主按钮 | 28px |
| 空状态图标 | 48px - 64px |

### 9.2 图标库
使用 **Lucide Icons** - 线条风格，2px 描边

---

## 10. 动画规范

### 10.1 过渡时长

| 类型 | 时长 | 缓动函数 |
|------|------|----------|
| 快速 | 150ms | ease-out |
| 默认 | 200ms | ease |
| 平滑 | 300ms | ease-in-out |
| 强调 | 400ms | cubic-bezier(0.4, 0, 0.2, 1) |

### 10.2 特色动画

#### 黑胶唱片旋转
```css
@keyframes spin-vinyl {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.vinyl-spinning {
  animation: spin-vinyl 8s linear infinite;
}

.vinyl-paused {
  animation-play-state: paused;
}
```

#### 音波动画
```css
@keyframes equalizer {
  0%, 100% { height: 4px; }
  50% { height: 16px; }
}

.equalizer-bar {
  animation: equalizer 0.8s ease-in-out infinite;
}
```

#### 脉冲效果 (正在播放)
```css
@keyframes pulse-ring {
  0% { transform: scale(0.8); opacity: 1; }
  100% { transform: scale(1.3); opacity: 0; }
}
```

---

## 11. 特色视觉元素

### 11.1 封面卡片

```
┌─────────────────────┐
│                     │
│      ┌───────┐      │
│      │ Cover │      │  封面尺寸: 160px - 200px
│      │ Image │      │  圆角: 8px
│      └───────┘      │  悬停: 显示播放按钮叠层
│                     │
│  Song Title         │  标题: 14px semibold, 单行截断
│  Artist Name        │  艺术家: 12px regular, 次要色
└─────────────────────┘
```

### 11.2 当前播放封面 (大)

```
         ┌─────────────┐
        ╱               ╲
       │    ┌───────┐    │    黑胶唱片效果
       │    │ Cover │    │    外圈: 深灰渐变圆环
       │    │ Image │    │    内圈封面: 圆形裁剪
       │    └───────┘    │    播放时旋转
        ╲               ╱     
         └─────────────┘

外圈尺寸: 280px
封面尺寸: 180px
旋转速度: 8s/圈
```

### 11.3 歌词显示

```
居中对齐
当前行: 
  - 字号: 24px
  - 颜色: #FFFFFF
  - 字重: 600
  
其他行:
  - 字号: 16px
  - 颜色: #727272
  - 字重: 400

行间距: 32px
过渡效果: 平滑滚动 + 渐变遮罩
```

---

## 12. CSS 变量汇总

```css
:root {
  /* 主色 */
  --color-primary: #EC4141;
  --color-primary-hover: #F25555;
  --color-primary-light: rgba(236, 65, 65, 0.15);
  
  /* 功能色 */
  --color-success: #1DB954;
  --color-warning: #F5A623;
  --color-error: #E53935;
  
  /* 间距 */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 24px;
  --spacing-2xl: 32px;
  
  /* 圆角 */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;
  
  /* 过渡 */
  --transition-fast: 150ms ease-out;
  --transition-normal: 200ms ease;
  --transition-smooth: 300ms ease-in-out;
  
  /* 布局 */
  --header-height: 56px;
  --sidebar-width: 240px;
  --sidebar-collapsed: 72px;
  --player-height: 80px;
}

/* 深色主题 */
.dark {
  --color-bg: #121212;
  --color-surface: #1A1A1A;
  --color-surface-elevated: #242424;
  --color-border: #2A2A2A;
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #B3B3B3;
  --color-text-tertiary: #727272;
}

/* 浅色主题 */
.light {
  --color-bg: #F5F5F5;
  --color-surface: #FFFFFF;
  --color-surface-elevated: #FFFFFF;
  --color-border: #E5E5E5;
  --color-text-primary: #121212;
  --color-text-secondary: #666666;
  --color-text-tertiary: #999999;
}
```

---

## 13. 设计预览

### 13.1 深色模式效果图

```
┌────────────────────────────────────────────────────────────┐
│ 🎵 MelodyFlow          [🔍 搜索歌曲...]           🌙 👤   │
├──────────────┬─────────────────────────────────────────────┤
│              │                                             │
│  🏠 首页     │   欢迎回来                                  │
│  🌐 发现     │                                             │
│  📁 本地     │   ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐          │
│              │   │ 🎵  │ │ 🎵  │ │ 🎵  │ │ 🎵  │          │
│  ───────     │   └─────┘ └─────┘ └─────┘ └─────┘          │
│  🕐 最近播放 │   热门推荐                                  │
│  ❤️ 我喜欢   │                                             │
│              │   ┌─────┐ ┌─────┐ ┌─────┐                  │
│  ───────     │   │ 🎵  │ │ 🎵  │ │ 🎵  │                  │
│  播放列表    │   └─────┘ └─────┘ └─────┘                  │
│  + 新建      │   新歌速递                                  │
│              │                                             │
├──────────────┴─────────────────────────────────────────────┤
│ ┌────┐  晴天 - 周杰伦      ◀◀  [▶]  ▶▶   ────●───  🔊 ── │
│ └────┘  《叶惠美》              🔀 🔁       1:23/4:29      │
└────────────────────────────────────────────────────────────┘

背景: #121212
侧边栏: #121212
播放栏: #1A1A1A
主色按钮: #EC4141
```

---

**⏳ 等待确认** - 请审阅以上设计规范，确认后执行 `/dev` 开始开发。
