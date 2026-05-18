/**
 * 算力资源管理服务
 * 提供资源注册、查询、更新等核心功能
 */
const { Resource, GPUResource, CPUResource, NPUResource } = require('../models/resource');

class ResourceService {
    constructor() {
        this.resources = new Map(); // 存储所有资源
        this.clusters = new Map(); // 存储集群信息
    }

    // 注册新资源
    registerResource(resourceData) {
        let resource;

        switch (resourceData.type.toLowerCase()) {
            case 'gpu':
                resource = new GPUResource(
                    resourceData.id,
                    resourceData.name,
                    resourceData.specs
                );
                break;
            case 'cpu':
                resource = new CPUResource(
                    resourceData.id,
                    resourceData.name,
                    resourceData.specs
                );
                break;
            case 'npu':
                resource = new NPUResource(
                    resourceData.id,
                    resourceData.name,
                    resourceData.specs
                );
                break;
            default:
                throw new Error(`不支持的资源类型: ${resourceData.type}`);
        }

        this.resources.set(resource.id, resource);
        return resource;
    }

    // 获取资源详情
    getResourceById(id) {
        return this.resources.get(id);
    }

    // 查询可用资源
    getAvailableResources(filter = {}) {
        const results = [];

        for (const [id, resource] of this.resources) {
            if (resource.isAvailable()) {
                // 应用过滤条件
                if (this.matchesFilter(resource, filter)) {
                    results.push(resource);
                }
            }
        }

        return results;
    }

    // 根据过滤条件匹配资源
    matchesFilter(resource, filter) {
        if (filter.type && resource.type !== filter.type) {
            return false;
        }

        if (filter.clusterId && resource.clusterId !== filter.clusterId) {
            return false;
        }

        // 检查规格匹配
        if (filter.minCores && resource.specs.cores < filter.minCores) {
            return false;
        }

        if (filter.minMemory && resource.specs.memory < filter.minMemory) {
            return false;
        }

        return true;
    }

    // 更新资源状态
    updateResourceStatus(id, newStatus) {
        const resource = this.resources.get(id);
        if (!resource) {
            throw new Error(`资源不存在: ${id}`);
        }

        resource.updateStatus(newStatus);
        return resource;
    }

    // 分配资源给任务
    allocateResource(resourceId, taskId) {
        const resource = this.resources.get(resourceId);
        if (!resource) {
            throw new Error(`资源不存在: ${resourceId}`);
        }

        if (!resource.isAvailable()) {
            throw new Error(`资源不可用: ${resourceId}`);
        }

        resource.updateStatus('busy');
        resource.taskId = taskId;
        return resource;
    }

    // 释放资源
    releaseResource(resourceId) {
        const resource = this.resources.get(resourceId);
        if (!resource) {
            throw new Error(`资源不存在: ${resourceId}`);
        }

        resource.updateStatus('available');
        delete resource.taskId;
        return resource;
    }

    // 获取资源统计信息
    getResourceStats() {
        const stats = {
            total: this.resources.size,
            available: 0,
            busy: 0,
            maintenance: 0,
            offline: 0,
            byType: {
                cpu: { total: 0, available: 0 },
                gpu: { total: 0, available: 0 },
                npu: { total: 0, available: 0 }
            }
        };

        for (const resource of this.resources.values()) {
            stats.byType[resource.type].total++;

            switch (resource.status) {
                case 'available':
                    stats.available++;
                    stats.byType[resource.type].available++;
                    break;
                case 'busy':
                    stats.busy++;
                    break;
                case 'maintenance':
                    stats.maintenance++;
                    break;
                case 'offline':
                    stats.offline++;
                    break;
            }
        }

        return stats;
    }
}

module.exports = new ResourceService();
