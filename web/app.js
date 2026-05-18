// 异构算力资源调度系统前端应用

class PowerSchedulerApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8080/api';
        this.views = document.querySelectorAll('.view');
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.modals = document.querySelectorAll('.modal');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
    }

    setupEventListeners() {
        // 导航按钮事件
        this.navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.id.replace('Btn', 'View'));
            });
        });

        // 添加资源按钮
        document.getElementById('addResourceBtn').addEventListener('click', () => {
            this.showModal('addResourceModal');
        });

        // 提交任务按钮
        document.getElementById('submitTaskBtn').addEventListener('click', () => {
            this.showModal('submitTaskModal');
        });

        // 模态框关闭按钮
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            this.modals.forEach(modal => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // 添加资源表单提交
        document.getElementById('addResourceForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addResource();
        });

        // 提交任务表单
        document.getElementById('submitTaskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitTask();
        });

        // 资源类型选择变化时更新规格字段
        document.getElementById('resourceType').addEventListener('change', (e) => {
            this.updateResourceSpecsFields(e.target.value);
        });

        // 文件上传区域
        const uploadArea = document.getElementById('modelUploadArea');
        const fileInput = document.getElementById('modelFileInput');

        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.uploadModels(Array.from(e.target.files));
            }
        });

        // 拖拽上传
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = Array.from(e.dataTransfer.files);
            this.uploadModels(files);
        });
    }

    switchView(viewId) {
        // 隐藏所有视图
        this.views.forEach(view => view.classList.remove('active'));
        // 移除所有导航按钮的激活状态
        this.navButtons.forEach(btn => btn.classList.remove('active'));

        // 显示选中的视图
        document.getElementById(viewId).classList.add('active');
        // 激活对应的导航按钮
        document.getElementById(viewId.replace('View', 'Btn')).classList.add('active');

        // 根据视图加载数据
        switch (viewId) {
            case 'dashboardView':
                this.loadDashboardData();
                break;
            case 'resourcesView':
                this.loadResources();
                break;
            case 'tasksView':
                this.loadTasks();
                break;
            case 'modelsView':
                this.loadModels();
                break;
        }
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
    }

    async loadDashboardData() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/stats`);
            const data = await response.json();

            if (data.success) {
                const stats = data.data;

                // 更新统计数字
                document.getElementById('totalResources').textContent = stats.resourceStats.total;
                document.getElementById('availableResources').textContent = stats.resourceStats.available;
                document.getElementById('runningTasks').textContent = stats.schedulerStats.runningTasks;
                document.getElementById('pendingTasks').textContent = stats.schedulerStats.pendingTasks;

                // 更新图表
                this.updateResourceTypeChart(stats.resourceStats.byType);
                this.updateResourceStatusChart(stats.resourceStats);
            }
        } catch (error) {
            console.error('加载仪表板数据失败:', error);
        }
    }

    updateResourceTypeChart(resourceTypes) {
        const ctx = document.getElementById('resourceTypeChart').getContext('2d');

        if (window.resourceTypeChart) {
            window.resourceTypeChart.destroy();
        }

        window.resourceTypeChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['CPU', 'GPU', 'NPU'],
                datasets: [{
                    data: [
                        resourceTypes.cpu.total,
                        resourceTypes.gpu.total,
                        resourceTypes.npu.total
                    ],
                    backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    updateResourceStatusChart(resourceStats) {
        const ctx = document.getElementById('resourceStatusChart').getContext('2d');

        if (window.resourceStatusChart) {
            window.resourceStatusChart.destroy();
        }

        window.resourceStatusChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['可用', '忙碌', '维护中', '离线'],
                datasets: [{
                    data: [
                        resourceStats.available,
                        resourceStats.busy,
                        resourceStats.maintenance,
                        resourceStats.offline
                    ],
                    backgroundColor: ['#4CAF50', '#FFC107', '#FF9800', '#F44336']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    async loadResources() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/resources`);
            const data = await response.json();

            if (data.success) {
                this.renderResources(data.data);
            }
        } catch (error) {
            console.error('加载资源数据失败:', error);
        }
    }

    renderResources(resources) {
        const tbody = document.getElementById('resourcesTableBody');
        tbody.innerHTML = '';

        resources.forEach(resource => {
            const row = document.createElement('tr');

            // 根据状态添加CSS类
            const statusClass = `status-${resource.status}`;

            row.innerHTML = `
        <td>${resource.id}</td>
        <td>${resource.name}</td>
        <td>${resource.type.toUpperCase()}</td>
        <td><span class="${statusClass}">${this.getStatusText(resource.status)}</span></td>
        <td>${this.formatResourceSpecs(resource.specs)}</td>
        <td>
          <button class="btn-action" onclick="app.updateResourceStatus('${resource.id}', '${resource.status === 'available' ? 'maintenance' : 'available'}')">
            ${resource.status === 'available' ? '维护' : '启用'}
          </button>
        </td>
      `;

            tbody.appendChild(row);
        });
    }

    getStatusText(status) {
        const statusMap = {
            'available': '可用',
            'busy': '忙碌',
            'maintenance': '维护中',
            'offline': '离线'
        };
        return statusMap[status] || status;
    }

    formatResourceSpecs(specs) {
        if (!specs) return '无规格信息';

        const parts = [];

        if (specs.cores) parts.push(`核心数: ${specs.cores}`);
        if (specs.memory) parts.push(`内存: ${specs.memory}MB`);
        if (specs.speed) parts.push(`频率: ${specs.speed}GHz`);
        if (specs.type) parts.push(`型号: ${specs.type}`);
        if (specs.tops) parts.push(`算力: ${specs.tops}TOPS`);

        return parts.join(', ');
    }

    async updateResourceStatus(resourceId, newStatus) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/resources/${resourceId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await response.json();

            if (data.success) {
                this.loadResources(); // 重新加载资源列表
            } else {
                alert('更新资源状态失败: ' + data.error);
            }
        } catch (error) {
            console.error('更新资源状态失败:', error);
            alert('更新资源状态失败: ' + error.message);
        }
    }

    updateResourceSpecsFields(resourceType) {
        const container = document.getElementById('resourceSpecsFields');

        let fieldsHtml = '';

        switch (resourceType) {
            case 'cpu':
                fieldsHtml = `
          <div class="form-group">
            <label for="cpuCores">核心数:</label>
            <input type="number" id="cpuCores" min="1" required>
          </div>
          <div class="form-group">
            <label for="cpuSpeed">频率 (GHz):</label>
            <input type="number" id="cpuSpeed" step="0.1" min="0.1" required>
          </div>
          <div class="form-group">
            <label for="cpuArchitecture">架构:</label>
            <input type="text" id="cpuArchitecture" value="x86_64">
          </div>
        `;
                break;

            case 'gpu':
                fieldsHtml = `
          <div class="form-group">
            <label for="gpuMemory">显存 (MB):</label>
            <input type="number" id="gpuMemory" min="1" required>
          </div>
          <div class="form-group">
            <label for="gpuType">GPU型号:</label>
            <input type="text" id="gpuType" required>
          </div>
          <div class="form-group">
            <label for="gpuComputeCapability">计算能力:</label>
            <input type="text" id="gpuComputeCapability" placeholder="如: 8.0">
          </div>
        `;
                break;

            case 'npu':
                fieldsHtml = `
          <div class="form-group">
            <label for="npuTops">算力 (TOPS):</label>
            <input type="number" id="npuTops" min="1" step="0.1" required>
          </div>
          <div class="form-group">
            <label for="npuMemory">内存 (MB):</label>
            <input type="number" id="npuMemory" min="1" required>
          </div>
          <div class="form-group">
            <label for="npuType">NPU型号:</label>
            <input type="text" id="npuType" required>
          </div>
        `;
                break;
        }

        container.innerHTML = fieldsHtml;
    }

    async addResource() {
        const name = document.getElementById('resourceName').value;
        const type = document.getElementById('resourceType').value;

        let specs = {};

        switch (type) {
            case 'cpu':
                specs = {
                    cores: parseInt(document.getElementById('cpuCores').value),
                    speed: parseFloat(document.getElementById('cpuSpeed').value),
                    architecture: document.getElementById('cpuArchitecture').value
                };
                break;

            case 'gpu':
                specs = {
                    memory: parseInt(document.getElementById('gpuMemory').value),
                    type: document.getElementById('gpuType').value,
                    computeCapability: document.getElementById('gpuComputeCapability').value
                };
                break;

            case 'npu':
                specs = {
                    tops: parseFloat(document.getElementById('npuTops').value),
                    memory: parseInt(document.getElementById('npuMemory').value),
                    type: document.getElementById('npuType').value
                };
                break;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/resources`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: `res_${Date.now()}`,
                    name,
                    type,
                    specs
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('资源添加成功！');
                document.getElementById('addResourceModal').style.display = 'none';
                document.getElementById('addResourceForm').reset();
                this.loadResources(); // 重新加载资源列表
            } else {
                alert('添加资源失败: ' + data.error);
            }
        } catch (error) {
            console.error('添加资源失败:', error);
            alert('添加资源失败: ' + error.message);
        }
    }

    async loadTasks() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/tasks`);
            const data = await response.json();

            if (data.success) {
                this.renderTasks(data.data);
            }
        } catch (error) {
            console.error('加载任务数据失败:', error);
        }
    }

    renderTasks(tasks) {
        const tbody = document.getElementById('tasksTableBody');
        tbody.innerHTML = '';

        tasks.forEach(task => {
            const row = document.createElement('tr');

            // 根据状态添加CSS类
            const statusClass = `status-${task.status}`;

            row.innerHTML = `
        <td>${task.id}</td>
        <td><span class="${statusClass}">${this.getTaskStatusText(task.status)}</span></td>
        <td>${task.type || '-'}</td>
        <td>${task.priority || 'medium'}</td>
        <td>${task.submittedAt ? new Date(task.submittedAt).toLocaleString() : '-'}</td>
        <td>${task.resourceId || '-'}</td>
        <td>
          ${task.status === 'running' ?
                    `<button class="btn-action" onclick="app.completeTask('${task.id}')">完成</button>` :
                    '-'}
        </td>
      `;

            tbody.appendChild(row);
        });
    }

    getTaskStatusText(status) {
        const statusMap = {
            'pending': '待处理',
            'running': '运行中',
            'completed': '已完成'
        };
        return statusMap[status] || status;
    }

    async completeTask(taskId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/tasks/${taskId}/complete`, {
                method: 'POST'
            });

            const data = await response.json();

            if (data.success) {
                this.loadTasks(); // 重新加载任务列表
            } else {
                alert('完成任务失败: ' + data.error);
            }
        } catch (error) {
            console.error('完成任务失败:', error);
            alert('完成任务失败: ' + error.message);
        }
    }

    async submitTask() {
        const task = {
            name: document.getElementById('taskName').value,
            type: document.getElementById('taskType').value,
            priority: document.getElementById('taskPriority').value,
            requirements: {
                minCores: parseInt(document.getElementById('minCores').value),
                minMemory: parseInt(document.getElementById('minMemory').value)
            }
        };

        const resourceType = document.getElementById('requiredResourceType').value;
        if (resourceType) {
            task.resourceType = resourceType;
        }

        try {
            const response = await fetch(`${this.apiBaseUrl}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(task)
            });

            const data = await response.json();

            if (data.success) {
                alert('任务提交成功！');
                document.getElementById('submitTaskModal').style.display = 'none';
                document.getElementById('submitTaskForm').reset();
                this.loadTasks(); // 重新加载任务列表
            } else {
                alert('提交任务失败: ' + data.error);
            }
        } catch (error) {
            console.error('提交任务失败:', error);
            alert('提交任务失败: ' + error.message);
        }
    }

    async uploadModels(files) {
        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);

            try {
                // 这里应该调用后端的模型上传API
                // 由于后端尚未实现该功能，暂时显示提示
                console.log(`准备上传模型: ${file.name}, 大小: ${file.size} bytes`);

                // 模拟上传成功
                alert(`已添加模型 "${file.name}" 到上传队列`);
            } catch (error) {
                console.error('上传模型失败:', error);
                alert(`上传模型 "${file.name}" 失败: ${error.message}`);
            }
        }
    }

    async loadModels() {
        // 模拟模型数据，实际应用中应从后端API获取
        const mockModels = [
            {
                name: 'ResNet50.onnx',
                size: '102MB',
                format: 'ONNX',
                uploadTime: new Date().toISOString(),
                status: 'ready'
            },
            {
                name: 'BERT_base.pb',
                size: '412MB',
                format: 'Protobuf',
                uploadTime: new Date(Date.now() - 86400000).toISOString(), // 1天前
                status: 'ready'
            }
        ];

        this.renderModels(mockModels);
    }

    renderModels(models) {
        const tbody = document.getElementById('modelsTableBody');
        tbody.innerHTML = '';

        models.forEach(model => {
            const row = document.createElement('tr');

            row.innerHTML = `
        <td>${model.name}</td>
        <td>${model.size}</td>
        <td>${model.format}</td>
        <td>${new Date(model.uploadTime).toLocaleString()}</td>
        <td><span class="status-${model.status}">${this.getModelStatusText(model.status)}</span></td>
        <td>
          <button class="btn-action">部署</button>
          <button class="btn-action" style="background: #dc3545;">删除</button>
        </td>
      `;

            tbody.appendChild(row);
        });
    }

    getModelStatusText(status) {
        const statusMap = {
            'ready': '就绪',
            'deploying': '部署中',
            'running': '运行中',
            'error': '错误'
        };
        return statusMap[status] || status;
    }
}

// 初始化应用
const app = new PowerSchedulerApp();
