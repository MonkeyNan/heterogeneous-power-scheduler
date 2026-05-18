/**
 * 主服务器文件
 * 启动Express服务器并配置中间件
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// 导入API路由
const apiRouter = require('./api');

// 创建Express应用
const app = express();
const PORT = process.env.PORT || 8080;

// 中间件配置
app.use(helmet()); // 安全头
app.use(cors()); // 跨域支持
app.use(morgan('combined')); // 日志记录
app.use(express.json({ limit: '10mb' })); // 解析JSON请求体
app.use(express.urlencoded({ extended: true })); // 解析URL编码请求体

// 静态文件服务
app.use(express.static('web'));

// API路由
app.use('/api', apiRouter);

// 健康检查端点
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// 根路径返回系统信息
app.get('/', (req, res) => {
    res.json({
        message: '异构算力资源调度系统 API',
        version: '1.0.0',
        endpoints: {
            resources: '/api/resources',
            tasks: '/api/tasks',
            stats: '/api/stats',
            health: '/health'
        }
    });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: '服务器内部错误'
    });
});

// 404处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: '接口不存在'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`异构算力资源调度系统服务器运行在端口 ${PORT}`);
    console.log(`访问 http://localhost:${PORT}/health 检查服务状态`);
});

module.exports = app;
