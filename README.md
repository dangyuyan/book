# Book Atelier

> 参考多看阅读的书架体验，增加批量导入、标签整理、作者筛选功能。

![React](https://img.shields.io/badge/React-18-20232A?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![IndexedDB](https://img.shields.io/badge/Storage-IndexedDB-8B5CF6)

## 项目简介

`Book Atelier` 是一个面向个人书库的阅读工具，当前版本聚焦于 Web MVP：

- 批量导入 `TXT`、`PDF`、常见图片格式
- 自动提取书名 / 作者信息
- 按标签、作者、格式进行筛选
- 支持长按进入批量操作模式
- 提供 `TXT`、`PDF`、漫画图片三种基础阅读视图
- 本地保存阅读进度与标签数据

Todo: 演进为桌面 App/移动 App。

## 功能特性

### 1. 批量导入

- 支持一次选择多个文件导入
- 支持导入漫画图片文件夹
- 自动识别文件格式：`txt` / `pdf` / `image`

### 2. 元信息提取

- 优先读取 PDF 元数据中的标题和作者
- 兼容常见文件名规则，如 `作者 - 书名`
- 对 TXT 文件尝试从开头内容中识别标题和作者
- 当识别置信度不足时，保留兜底结果

### 3. 书库管理

- 书架卡片展示书名、作者、标签、格式、导入时间、阅读进度
- 支持按关键词搜索
- 支持按作者、标签、格式筛选
- 支持标签的单次或批量添加

### 4. 批量操作

- 长按卡片进入选择模式
- 支持全选当前筛选结果
- 支持批量删除
- 支持批量添加标签

### 5. 阅读体验

- `TXT`：连续滚动阅读、字号调整、行距调整、主题切换
- `PDF`：分页阅读、翻页、缩放
- `漫画`：图片序列滚动浏览，记录当前阅读位置

## 技术栈

- 前端：React 18 + TypeScript + Vite
- 样式：Tailwind CSS
- 路由：React Router
- 状态管理：Zustand
- 本地存储：IndexedDB + Dexie
- PDF 渲染：pdfjs-dist
- 测试：Vitest

## 本地运行

### 环境要求

- Node.js 20+
- npm 10+

### 启动步骤

```bash
npm install
npm run dev
```

默认开发地址：

```text
http://127.0.0.1:4173/
```

### 常用命令

```bash
npm run dev
npm run check
npm run test
npm run build
```

## 项目结构

```text
book/
├── .trae/documents/         # PRD 和技术架构文档
├── src/
│   ├── components/          # 书架、筛选、阅读器等 UI 组件
│   ├── hooks/               # 长按、对象 URL 等复用逻辑
│   ├── lib/                 # 存储、导入、元信息提取等核心逻辑
│   ├── pages/               # 首页与阅读页
│   ├── store/               # Zustand 状态管理
│   └── types/               # 类型定义
├── README.md
└── package.json
```

## 当前存储设计

当前版本采用浏览器本地存储方案：

- `books`：保存书籍元信息、标签 ID、阅读进度
- `files`：保存导入文件的原始 `Blob`
- `tags`：保存标签信息

也就是说，当前是一个离线优先的 Web 版本，文件和索引都保存在本地浏览器数据库中。

## 后续规划

- [ ] 支持 EPUB / CBZ
- [ ] 支持编辑书名、作者、标签
- [ ] 增加封面提取与书架视图优化
- [ ] 支持更强的去重策略，如文件 hash
- [ ] 从 Web 版本迁移到桌面 App（如 Tauri）
- [ ] 引入 SQLite + 本地文件系统存储模型

## 文档
- [技术架构文档](./documents/BookAtelier_%E6%8A%80%E6%9C%AF%E6%9E%B6%E6%9E%84.md)

## License

当前仓库未单独声明开源协议。如需上传到 GitHub 并对外开源，建议补充 `LICENSE` 文件。
