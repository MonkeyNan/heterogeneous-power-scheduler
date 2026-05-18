/**
 * 算力资源模型
 * 定义系统中各种计算资源的数据结构
 */

class Resource {
    constructor(id, type, name, specs, status = 'available') {
        this.id = id;
        this.type = type; // cpu, gpu, npu
        this.name = name;
        this.specs = specs; // 资源规格信息
        this.status = status; // available, busy, maintenance, offline
        this.clusterId = null;
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }

    // 更新资源状态
    updateStatus(newStatus) {
        this.status = newStatus;
        this.updatedAt = new Date();
    }

    // 检查资源是否可用
    isAvailable() {
        return this.status === 'available';
    }
}

// GPU 特定属性
class GPUResource extends Resource {
    constructor(id, name, gpuSpecs) {
        super(id, 'gpu', name, gpuSpecs);
        this.gpuType = gpuSpecs.type || 'unknown';
        this.memory = gpuSpecs.memory || 0; // MB
        this.computeCapability = gpuSpecs.computeCapability || '0.0';
        this.driverVersion = gpuSpecs.driverVersion || 'unknown';
    }
}

// CPU 特定属性
class CPUResource extends Resource {
    constructor(id, name, cpuSpecs) {
        super(id, 'cpu', name, cpuSpecs);
        this.cores = cpuSpecs.cores || 0;
        this.speed = cpuSpecs.speed || 0; // GHz
        this.architecture = cpuSpecs.architecture || 'x86_64';
    }
}

// NPU 特定属性
class NPUResource extends Resource {
    constructor(id, name, npuSpecs) {
        super(id, 'npu', name, npuSpecs);
        this.npuType = npuSpecs.type || 'unknown';
        this.tops = npuSpecs.tops || 0; // TOPS (Tera Operations Per Second)
        this.memory = npuSpecs.memory || 0; // MB
    }
}

module.exports = {
    Resource,
    GPUResource,
    CPUResource,
    NPUResource
};
