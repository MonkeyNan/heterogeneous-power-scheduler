/**
 * 算力调度服务
 * 负责任务分配、资源调度、负载均衡等核心调度逻辑
 */
const resourceService = require('./resourceService');

class SchedulerService {
    constructor() {
        this.tasks = new Map(); // 存储待调度的任务
        this.runningTasks = new Map(); // 存储正在运行的任务
        this.schedulingStrategies = {
            'load_balance': this.loadBalanceStrategy.bind(this),
            'priority': this.priorityStrategy.bind(this),
            'resource_reservation': this.resourceReservationStrategy.bind(this)
        };
    }

    // 提交任务进行调度
    submitTask(task) {
        task.id = task.id || this.generateTaskId();
        task.status = 'pending';
        task.submittedAt = new Date();
        task.priority = task.priority || 'medium';

        this.tasks.set(task.id, task);

        // 尝试立即调度
        this.schedulePendingTasks();

        return task;
    }

    // 调度待处理任务
    schedulePendingTasks() {
        for (const [taskId, task] of this.tasks) {
            if (task.status === 'pending') {
                this.attemptScheduleTask(task);
            }
        }
    }

    // 尝试调度单个任务
    attemptScheduleTask(task) {
        try {
            const strategy = task.strategy || 'load_balance';
            const schedulingFn = this.schedulingStrategies[strategy];

            if (!schedulingFn) {
                throw new Error(`不支持的调度策略: ${strategy}`);
            }

            const allocatedResource = schedulingFn(task);

            if (allocatedResource) {
                // 任务成功分配到资源
                this.startTaskOnResource(task, allocatedResource);
                return true;
            }

            return false;
        } catch (error) {
            console.error(`调度任务失败 ${task.id}:`, error.message);
            return false;
        }
    }

    // 在指定资源上启动任务
    startTaskOnResource(task, resource) {
        // 从待调度列表移除
        this.tasks.delete(task.id);

        // 添加到运行中任务列表
        task.status = 'running';
        task.resourceId = resource.id;
        task.startedAt = new Date();

        this.runningTasks.set(task.id, task);

        // 占用资源
        resourceService.allocateResource(resource.id, task.id);

        console.log(`任务 ${task.id} 已分配到资源 ${resource.id}`);

        return task;
    }

    // 负载均衡调度策略
    loadBalanceStrategy(task) {
        // 根据任务需求找到最适合的可用资源
        const filters = this.buildResourceFilters(task);
        const availableResources = resourceService.getAvailableResources(filters);

        if (availableResources.length === 0) {
            return null;
        }

        // 选择负载最低的资源（这里简化为按ID排序取第一个，实际可按更复杂的指标）
        return availableResources.sort((a, b) => a.id.localeCompare(b.id))[0];
    }

    // 优先级调度策略
    priorityStrategy(task) {
        // 高优先级任务优先分配更好的资源
        const filters = this.buildResourceFilters(task);
        const availableResources = resourceService.getAvailableResources(filters);

        if (availableResources.length === 0) {
            return null;
        }

        // 根据资源性能排序（例如：GPU内存更大、CPU核数更多等）
        return this.rankResourcesByPerformance(availableResources)[0];
    }

    // 资源预留调度策略
    resourceReservationStrategy(task) {
        // 检查是否有预留资源满足需求
        if (task.reservedResourceId) {
            const reservedResource = resourceService.getResourceById(task.reservedResourceId);

            if (reservedResource && reservedResource.isAvailable()) {
                return reservedResource;
            }
        }

        // 如果没有预留或预留不可用，则使用其他策略
        return this.loadBalanceStrategy(task);
    }

    // 构建资源过滤器
    buildResourceFilters(task) {
        const filters = {};

        if (task.resourceType) {
            filters.type = task.resourceType;
        }

        // 根据任务需求添加最小规格要求
        if (task.requirements) {
            if (task.requirements.minCores) {
                filters.minCores = task.requirements.minCores;
            }
            if (task.requirements.minMemory) {
                filters.minMemory = task.requirements.minMemory;
            }
        }

        return filters;
    }

    // 根据性能对资源排序
    rankResourcesByPerformance(resources) {
        return resources.sort((a, b) => {
            // 对于GPU，按内存大小排序
            if (a.type === 'gpu' && b.type === 'gpu') {
                return b.specs.memory - a.specs.memory;
            }

            // 对于CPU，按核心数排序
            if (a.type === 'cpu' && b.type === 'cpu') {
                return b.specs.cores - a.specs.cores;
            }

            // 对于NPU，按TOPS排序
            if (a.type === 'npu' && b.type === 'npu') {
                return b.specs.tops - a.specs.tops;
            }

            // 不同类型资源的比较逻辑可以进一步细化
            return 0;
        });
    }

    // 生成任务ID
    generateTaskId() {
        return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // 完成任务
    completeTask(taskId) {
        const task = this.runningTasks.get(taskId);

        if (!task) {
            throw new Error(`任务不存在: ${taskId}`);
        }

        // 释放占用的资源
        if (task.resourceId) {
            resourceService.releaseResource(task.resourceId);
        }

        // 从运行中任务列表移除
        this.runningTasks.delete(taskId);

        task.status = 'completed';
        task.completedAt = new Date();

        console.log(`任务 ${taskId} 已完成`);

        return task;
    }

    // 获取调度统计信息
    getSchedulerStats() {
        return {
            pendingTasks: this.tasks.size,
            runningTasks: this.runningTasks.size,
            totalTasksProcessed: this.getCompletedTaskCount(),
            resourceUtilization: resourceService.getResourceStats()
        };
    }

    // 获取已完成任务数量（简化实现）
    getCompletedTaskCount() {
        // 实际应用中可以从持久化存储获取历史数据
        return 0;
    }

    // 获取运行中的任务
    getRunningTasks() {
        return Array.from(this.runningTasks.values());
    }

    // 获取待处理的任务
    getPendingTasks() {
        return Array.from(this.tasks.values());
    }
}

module.exports = new SchedulerService();
