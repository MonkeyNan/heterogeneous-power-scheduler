# 异构算力资源调度系统

一个面向海量大数据人工智能算力需求的异构资源统一纳管与调度系统，支持CPU/GPU/NPU等主流计算单元的统一管理，具备分布式、高可用、横向扩展能力。

## 功能特性

- **异构资源统一纳管**：支持CPU、GPU、NPU等多种计算资源的统一接入和管理
- **智能资源调度**：多种调度策略（负载均衡、优先级、资源预留）确保资源高效利用
- **可视化管理界面**：直观的Web界面展示资源状态和任务进度
- **模型管理**：支持AI模型的上传、部署和管理
- **高可用架构**：分布式设计，支持大规模集群管理
- **实时监控**：资源利用率、任务状态等关键指标实时监控

## 系统架构

### 核心模块

1. **资源管理模块**
   - 资源注册与发现
   - 资源状态监控
   - 资源健康检查

2. **调度引擎**
   - 智能任务分配
   - 负载均衡
   - 优先级调度

3. **API网关**
   - RESTful API接口
   - 认证授权
   - 请求路由

4. **Web控制台**
   - 资源管理界面
   - 任务调度界面
   - 实时监控面板

### 技术栈

- **后端**: Node.js + Express
- **前端**: HTML/CSS/JavaScript + Chart.js
- **数据库**: PostgreSQL (计划集成)
- **消息队列**: Redis (计划集成)
- **容器编排**: Docker/Kubernetes (计划集成)

## 快速开始

### 环境要求

- Node.js >= 14.0.0
- npm 或 yarn

### 安装步骤

1. 克隆项目
   ```bash
   git clone <repository-url>
   cd heterogeneous-power-scheduler
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动服务
   ```bash
   npm start
   ```

4. 访问系统
   - Web界面: http://localhost:8080
   - API文档: http://localhost:8080/api

### 开发模式

```bash
npm run dev
```

## API 接口

### 资源管理

- `GET /api/resources` - 获取所有资源
- `POST /api/resources` - 注册新资源
- `GET /api/resources/:id` - 获取特定资源
- `PUT /api/resources/:id/status` - 更新资源状态

### 任务调度

- `POST /api/tasks` - 提交新任务
- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks/:id/complete` - 完成任务

### 系统状态

- `GET /api/stats` - 获取系统统计信息
- `GET /health` - 健康检查

## 使用指南

### 1. 添加计算资源

通过Web界面或API添加CPU、GPU、NPU等计算资源，系统会自动进行资源发现和状态监控。

### 2. 提交计算任务

用户可以通过界面提交训练、推理或数据处理任务，系统根据任务需求和资源状况自动分配最优资源。

### 3. 监控系统状态

实时查看资源利用率、任务进度、系统健康状况等关键指标。

## 扩展功能

- **多租户支持**：不同用户/团队的资源隔离
- **成本管理**：资源使用成本计算和计费
- **弹性伸缩**：根据负载自动扩缩容
- **作业排队**：任务优先级和排队机制
- **故障恢复**：自动故障检测和恢复

## 部署

### 生产环境部署

1. 配置环境变量
2. 设置数据库连接
3. 配置负载均衡
4. 启用HTTPS

### Docker部署

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 8080
CMD ["npm", "start"]
```

## 贡献

欢迎提交Issue和Pull Request来改进系统功能。

## 许可证

MIT License
