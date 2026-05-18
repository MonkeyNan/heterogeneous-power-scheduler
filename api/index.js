/**
 * API入口文件
 * 定义所有REST API端点
 */
const express = require('express');
const router = express.Router();

// 导入服务
const resourceService = require('../services/resourceService');
const schedulerService = require('../services/schedulerService');

// 获取所有资源
router.get('/resources', (req, res) => {
    try {
        const filter = req.query;
        const resources = resourceService.getAvailableResources(filter);
        res.json({
            success: true,
            data: resources,
            count: resources.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// 注册新资源
router.post('/resources', (req, res) => {
    try {
        const resource = resourceService.registerResource(req.body);
        res.status(201).json({
            success: true,
            data: resource
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// 获取资源详情
router.get('/resources/:id', (req, res) => {
    try {
        const resource = resourceService.getResourceById(req.params.id);
        if (!resource) {
            return res.status(404).json({
                success: false,
                error: '资源不存在'
            });
        }

        res.json({
            success: true,
            data: resource
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// 更新资源状态
router.put('/resources/:id/status', (req, res) => {
    try {
        const { status } = req.body;
        const resource = resourceService.updateResourceStatus(req.params.id, status);
        res.json({
            success: true,
            data: resource
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// 提交新任务
router.post('/tasks', (req, res) => {
    try {
        const task = schedulerService.submitTask(req.body);
        res.status(201).json({
            success: true,
            data: task
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// 获取所有任务
router.get('/tasks', (req, res) => {
    try {
        const status = req.query.status;
        let tasks = [];

        if (status === 'running') {
            tasks = schedulerService.getRunningTasks();
        } else if (status === 'pending') {
            tasks = schedulerService.getPendingTasks();
        } else {
            tasks = [
                ...schedulerService.getRunningTasks(),
                ...schedulerService.getPendingTasks()
            ];
        }

        res.json({
            success: true,
            data: tasks,
            count: tasks.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// 完成任务
router.post('/tasks/:id/complete', (req, res) => {
    try {
        const task = schedulerService.completeTask(req.params.id);
        res.json({
            success: true,
            data: task
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// 获取系统统计信息
router.get('/stats', (req, res) => {
    try {
        const stats = {
            resourceStats: resourceService.getResourceStats(),
            schedulerStats: schedulerService.getSchedulerStats()
        };

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
