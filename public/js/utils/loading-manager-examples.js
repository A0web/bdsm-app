/**
 * 加载管理器使用示例
 * 
 * 使用方法：
 * 1. 在任何需要显示加载状态的地方调用 loadingManager
 * 2. loadingManager 已挂载到 window 对象，全局可用
 */

// === 基本用法示例 ===

// 1. 显示加载遮罩
function exampleShowLoading() {
    // 简单用法
    loadingManager.showLoading('正在加载数据...');
    
    // 带超时和关闭按钮
    loadingManager.showLoading('处理中，请稍候...', {
        timeout: 10000, // 10 秒后自动隐藏
        closable: true   // 显示关闭按钮
    });
}

// 2. 隐藏加载遮罩
function exampleHideLoading() {
    loadingManager.hideLoading();
}

// 3. 显示进度条
function exampleShowProgress() {
    // 初始化进度条
    loadingManager.showProgress(0, '开始上传...');
    
    // 模拟进度更新
    let progress = 0;
    const interval = setInterval(() => {
        progress += 10;
        loadingManager.updateProgress(progress, `上传中... ${progress}%`);
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => loadingManager.hideProgress(), 500);
        }
    }, 200);
}

// 4. 显示通知消息
function exampleShowNotification() {
    // 成功通知
    loadingManager.showNotification('操作成功完成！', 'success', 3000);
    
    // 错误通知
    loadingManager.showNotification('发生错误，请稍后重试', 'error', 5000);
    
    // 警告通知
    loadingManager.showNotification('请注意此操作的后果', 'warning', 4000);
    
    // 信息通知
    loadingManager.showNotification('系统正在维护中', 'info', 3000);
}

// 5. 显示确认对话框
async function exampleShowConfirm() {
    const confirmed = await loadingManager.showConfirm('确定要删除此项吗？此操作不可恢复。');
    
    if (confirmed) {
        // 用户点击了确认
        loadingManager.showNotification('删除成功', 'success');
    } else {
        // 用户点击了取消
        loadingManager.showNotification('已取消操作', 'info');
    }
}

// === 实际应用场景 ===

// 场景 1: API 请求
async function fetchWithLoading(url) {
    try {
        loadingManager.showLoading('正在获取数据...');
        
        const response = await fetch(url);
        const data = await response.json();
        
        loadingManager.hideLoading();
        return data;
    } catch (error) {
        loadingManager.hideLoading();
        loadingManager.showNotification(`请求失败：${error.message}`, 'error');
        throw error;
    }
}

// 场景 2: 文件上传
async function uploadFile(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        const xhr = new XMLHttpRequest();
        
        loadingManager.showProgress(0, '准备上传...');
        
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                loadingManager.updateProgress(percentComplete, `上传中... ${Math.round(percentComplete)}%`);
            }
        });
        
        xhr.addEventListener('load', () => {
            loadingManager.hideProgress();
            loadingManager.showNotification('上传成功！', 'success');
        });
        
        xhr.addEventListener('error', () => {
            loadingManager.hideProgress();
            loadingManager.showNotification('上传失败', 'error');
        });
        
        xhr.open('POST', '/api/upload');
        xhr.send(formData);
    } catch (error) {
        loadingManager.hideProgress();
        loadingManager.showNotification(`上传错误：${error.message}`, 'error');
    }
}

// 场景 3: 表单提交
async function submitFormWithLoading(formElement) {
    const confirmed = await loadingManager.showConfirm('确定要提交此表单吗？');
    
    if (!confirmed) return;
    
    try {
        loadingManager.showLoading('正在提交数据...');
        
        const formData = new FormData(formElement);
        const response = await fetch('/api/submit', {
            method: 'POST',
            body: JSON.stringify(Object.fromEntries(formData)),
            headers: { 'Content-Type': 'application/json' }
        });
        
        const result = await response.json();
        
        loadingManager.hideLoading();
        
        if (result.success) {
            loadingManager.showNotification(result.message || '提交成功', 'success');
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        loadingManager.hideLoading();
        loadingManager.showNotification(`提交失败：${error.message}`, 'error');
    }
}

// 场景 4: 批量操作
async function batchOperations(operations) {
    loadingManager.showProgress(0, `准备执行 ${operations.length} 个操作...`);
    
    const total = operations.length;
    let completed = 0;
    
    for (let i = 0; i < operations.length; i++) {
        try {
            await operations[i]();
            completed++;
            
            const percent = (completed / total) * 100;
            loadingManager.updateProgress(percent, `已完成 ${completed}/${total} 个操作`);
        } catch (error) {
            console.error(`操作 ${i + 1} 失败:`, error);
            loadingManager.showNotification(`第 ${i + 1} 个操作失败`, 'warning');
        }
    }
    
    setTimeout(() => {
        loadingManager.hideProgress();
        loadingManager.showNotification(`批量操作完成，成功 ${completed}/${total}`, 'success');
    }, 1000);
}

// === 在现有代码中集成 ===

// 修改现有的 API 调用函数，添加加载状态
async function submitTestResults(answers) {
    try {
        // 显示加载
        loadingManager.showLoading('正在保存测试结果...');
        
        const response = await fetch('/api/results', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers })
        });
        
        const result = await response.json();
        
        // 隐藏加载
        loadingManager.hideLoading();
        
        if (result.success) {
            loadingManager.showNotification('测试结果已保存！', 'success');
            return result;
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        loadingManager.hideLoading();
        loadingManager.showNotification(`保存失败：${error.message}`, 'error');
        throw error;
    }
}
