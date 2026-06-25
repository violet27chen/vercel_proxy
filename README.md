# Vercel Proxy

部署在 Vercel 上的多用途代理服务，支持 Git、NPM、PIP 等多种协议的加速访问。

## 功能特性

- Git 代理（GitHub）
- NPM 代理（registry.npmjs.org）
- PIP 代理（PyPI）
- Raw GitHub 文件代理
- GHCR 容器 registry 代理
- 前端页面展示代理配置
- Git 命令一键转换为加速版本

## 部署

1. Fork 此仓库: https://github.com/violet27chen/vercel_proxy.git
2. 在 Vercel 中导入项目
3. 部署完成

## 使用方法

### Git 代理

```bash
git clone https://your-domain.vercel.app/git/https://github.com/user/repo.git
```

或配置 Git 使用代理：

```bash
git config --global url."https://your-domain.vercel.app/git/https://github.com/".insteadOf "https://github.com/"
```

### NPM 代理

```bash
npm config set registry https://your-domain.vercel.app/npm/
```

### PIP 代理

```bash
pip install package -i https://your-domain.vercel.app/pip/simple
```

或配置 pip 源：

```bash
pip config set global.index-url https://your-domain.vercel.app/pip/simple
```

### Raw GitHub 文件代理

直接访问 raw.githubusercontent.com 的内容

```bash
curl https://your-domain.vercel.app/raw/user/repo/branch/file
```

### GHCR 代理

```bash
docker pull https://your-domain.vercel.app/ghcr/user/image:tag
```

## 本地开发

```bash
npm install
npm run dev
```

服务将在 http://localhost:3000 启动
