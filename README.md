# 🎵 MelodyFlow - 现代化网页音乐播放器

<div align="center">

![MelodyFlow](https://img.shields.io/badge/MelodyFlow-v1.0.0-red?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=flat-square&logo=typescript)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)

**功能完整、界面精美的网页端音乐播放器**

支持本地音乐上传播放 | 网络音乐搜索播放 | 专业级播放控制

</div>

---

## ✨ 功能特性

### 🎧 本地音乐
- 📁 文件选择上传，支持拖放操作
- 🎵 支持 MP3、WAV、FLAC、OGG、AAC、M4A 格式
- 📝 自动解析音乐元数据（标题、艺术家、专辑、封面）
- 💾 IndexedDB 本地存储，数据持久化

### 🌐 网络音乐
- 🔍 关键词搜索网络音乐资源
- 📊 搜索结果分页加载
- ▶️ 在线流畅播放
- 🔥 热门搜索推荐 & 新歌速递

### 🎛️ 播放控制
- ▶️ 播放/暂停、上一曲/下一曲
- 📊 进度条拖拽跳转
- 🔊 音量调节、静音切换
- 🔁 播放模式：顺序播放、单曲循环、随机播放

### 📋 播放列表
- ➕ 创建、删除、重命名播放列表
- 📝 添加、删除、排序歌曲
- 💾 数据持久化存储

### 🎨 用户界面
- 🌓 深色/浅色主题切换
- 📱 响应式设计，移动端适配
- 🎵 播放动画效果
- ⏰ 睡眠定时器

---

## 🚀 快速开始

### 方式一：Docker 部署（推荐）

```bash
# 进入项目目录
cd label-01849

# 一键启动（前台运行可看到启动成功日志）
docker compose up

# 或后台运行
docker compose up -d
```

**启动成功时**，前端容器会输出：

```
==============================================
  MelodyFlow Startup Success
==============================================
  Frontend: http://localhost:3000
  Music API: http://localhost:3001
==============================================
```

**访问地址**：
- **前端界面**: http://localhost:3000
- **音乐 API**: http://localhost:3001

后台启动时查看日志确认：
```bash
docker compose logs frontend
```

### 方式二：本地开发

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 另开终端，启动 API 服务
docker run -p 3001:3000 binaryify/netease_cloud_music_api:latest
```

访问 http://localhost:5173

---

## 📁 项目结构

```
label-01849/
├── docker-compose.yml      # Docker 编排配置
├── README.md               # 项目说明
├── docs/
│   ├── Requirements.md     # 需求规格说明
│   ├── Roadmap.md          # 开发路线图
│   └── DesignSpec.md       # 设计规范
└── frontend/
    ├── Dockerfile          # 前端容器构建
    ├── nginx.conf          # Nginx 配置
    ├── package.json        # 依赖管理
    └── src/
        ├── components/     # React 组件
        │   ├── Layout/     # 布局组件
        │   ├── Player/     # 播放器组件
        │   ├── Search/     # 搜索组件
        │   ├── Track/      # 曲目组件
        │   └── Upload/     # 上传组件
        ├── stores/         # Zustand 状态管理
        ├── services/       # API 服务
        ├── hooks/          # 自定义 Hooks
        ├── types/          # TypeScript 类型
        └── utils/          # 工具函数
```

---

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| 样式方案 | Tailwind CSS |
| 状态管理 | Zustand |
| 本地存储 | IndexedDB (Dexie.js) |
| 音频处理 | HTML5 Audio API |
| 元数据解析 | music-metadata-browser |
| 图标库 | Lucide Icons |
| 构建工具 | Vite |
| 容器化 | Docker + Nginx |
| 音乐 API | NeteaseCloudMusicApi |

---

## 📸 界面预览

### 深色模式
- 沉浸式深黑背景
- 网易云红主色调
- 精致的卡片设计
- 流畅的动画效果

### 浅色模式
- 明亮清新的界面
- 良好的对比度
- 舒适的阅读体验

---

## ⚙️ 配置说明

### 端口配置

| 服务 | 默认端口 | 说明 |
|------|----------|------|
| Frontend | 3000 | 前端 Web 界面 |
| Music API | 3001 | 网易云音乐 API |

修改端口：编辑 `docker-compose.yml` 中的 ports 配置

### 环境变量

```yaml
# docker-compose.yml
services:
  frontend:
    environment:
      - VITE_API_BASE_URL=http://localhost:3001  # API 地址
```

---

## 📦 交付与部署

**交付标准**：通过 `docker compose up` 即可启动，无需额外配置。

**验证步骤**：
1. 执行 `docker compose up`，等待前端容器输出 `MelodyFlow Startup Success` 及访问 URL。
2. 浏览器访问 http://localhost:3000，确认页面加载正常。
3. 可选：搜索歌曲或上传本地音乐，验证播放功能。

**容器状态**：`docker compose ps` 中 `frontend` 与 `music-api` 均应为 `running`（healthy）。

---

## 🔧 常用命令

```bash
# 启动服务（推荐先前台运行确认启动成功）
docker compose up
# 或后台运行
docker compose up -d

# 查看启动日志（含 Startup Success）
docker compose logs frontend

# 查看所有日志
docker compose logs -f

# 停止服务
docker compose down

# 重新构建并启动
docker compose up -d --build

# 查看容器状态
docker compose ps
```

---

## 📝 开发说明

### 代码规范
- TypeScript 严格模式
- ESLint 代码检查
- 组件化设计
- 类型安全

### 状态管理
- `playerStore`: 播放器状态（播放控制、队列、历史）
- `libraryStore`: 音乐库状态（本地曲目、播放列表）
- `searchStore`: 搜索状态（结果、热门搜索）
- `themeStore`: 主题状态（深色/浅色）

### API 接口
所有网络音乐请求通过 `/api` 代理到后端服务。

---

## 🐛 问题排查

### 网络音乐无法播放
1. 检查 music-api 服务是否正常运行
2. 查看浏览器控制台错误信息
3. 部分歌曲可能因版权限制无法播放

### 本地音乐无法解析
1. 确认文件格式是否支持
2. 检查文件是否损坏
3. 尝试不同的音乐文件

### Docker 构建失败
1. 确保 Docker 和 Docker Compose 已安装
2. 检查网络连接
3. 尝试清理缓存后重新构建

---

## 📄 许可证

MIT License

---

<div align="center">

**MelodyFlow** - 让音乐触手可及 🎵

Made with ❤️ using React & TypeScript

</div>
