// 朋友圈分析助手 - 简化版（纯前端实现）

// 配置
const MAX_IMAGES = 9; // 最大上传图片数量
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 最大文件大小（5MB）

// 已上传的文件列表
let uploadedFiles = [];

// DOM元素
let fileInput, browseBtn, dropArea, previewContainer, analyzeBtn, progressBar, progressText, uploadProgress, resultSection, resultContent, restartBtn;

// 模拟分析结果
const mockAnalysisResult = `## 朋友圈图片分析

### 整体印象
- **视觉风格**：图片风格统一，色彩鲜明，整体呈现清新自然的感觉
- **内容结构**：包含旅行、运动和生活场景，展现了丰富多样的生活体验
- **情感基调**：积极向上，传递出快乐、自由、热爱生活的态度

### 性格分析
- **主要特征**：开朗活泼、积极向上，喜欢分享生活中的美好瞬间
- **行为倾向**：具有较强的好奇心和探索欲，重视朋友和家人之间的关系
- **情感表达**：性格直率，情感表达较为丰富

### 兴趣爱好
- **旅行**：热爱探索不同的地方和文化
- **运动**：注重健康，有运动习惯
- **生活品质**：追求高品质的生活方式

### 生活方式
- **生活规律**：作息较为规律，注重生活品质
- **社交圈**：社交圈比较广泛，经常参加各种聚会和活动
- **自我平衡**：懂得享受独处时光，追求内外平衡

### 价值观
- **人际关系**：重视真诚和善良，对朋友和家人非常关心
- **个人成长**：注重个人成长和自我提升
- **生活意义**：重视生活的意义和价值，追求内心的平静和满足感

### 情感状态
- **当前状态**：情感状态比较稳定，心态积极乐观
- **未来期待**：对未来的感情生活持有开放和期待的态度
- **情绪表达**：很少表达负面情绪，更多的是分享快乐和感恩的时刻

### 异性吸引力评估
- **魅力指数**：★★★★☆
- **吸引点**：生活丰富、积极向上、有品位
- **提升建议**：可以适当增加一些深度内容，比如阅读心得或旅行感悟，展现内在魅力

### 交往建议
1. **话题切入**：可以从TA的兴趣爱好入手，比如聊旅行经历、运动心得，更容易找到共同话题
2. **互动技巧**：表现出对TA生活的关注和欣赏，真诚地赞美TA分享的内容
3. **相处机会**：可以邀请TA一起参加一些户外活动，创造更多相处机会
4. **心态匹配**：保持积极乐观的心态，与TA的正能量相匹配
5. **沟通方式**：耐心倾听TA的想法和感受，展现你的真诚和体贴`;

// 初始化应用
function initApp() {
    console.log('初始化应用...');
    
    // 获取DOM元素
    fileInput = document.getElementById('fileInput');
    browseBtn = document.getElementById('browseBtn');
    dropArea = document.getElementById('dropArea');
    previewContainer = document.getElementById('previewContainer');
    analyzeBtn = document.getElementById('analyzeBtn');
    progressBar = document.getElementById('progressBar');
    progressText = document.getElementById('progressText');
    uploadProgress = document.querySelector('.upload-progress');
    resultSection = document.getElementById('resultSection');
    resultContent = document.getElementById('resultContent');
    restartBtn = document.getElementById('restartBtn');
    
    // 绑定事件
    bindEvents();
    
    // 初始化分析按钮状态
    updateAnalyzeButton();
    
    console.log('应用初始化完成！');
}

// 绑定事件
function bindEvents() {
    // 文件选择事件
    fileInput.addEventListener('change', handleFileSelect);
    
    // 拖拽事件
    dropArea.addEventListener('dragover', handleDragOver);
    dropArea.addEventListener('dragleave', handleDragLeave);
    dropArea.addEventListener('drop', handleDrop);
    
    // 分析按钮事件
    analyzeBtn.addEventListener('click', handleAnalyze);
    
    // 重新分析按钮事件
    restartBtn.addEventListener('click', handleRestart);
}

// 文件选择处理
function handleFileSelect(event) {
    console.log('文件选择事件触发');
    const files = Array.from(event.target.files);
    processFiles(files);
    
    // 清空文件输入，允许重复选择相同文件
    event.target.value = '';
}

// 拖拽处理
function handleDragOver(event) {
    event.preventDefault();
    dropArea.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    dropArea.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    dropArea.classList.remove('dragover');
    
    const files = Array.from(event.dataTransfer.files);
    processFiles(files);
}

// 处理文件
function processFiles(files) {
    console.log('开始处理文件:', files.length);
    
    // 检查文件数量
    if (uploadedFiles.length + files.length > MAX_IMAGES) {
        const availableSlots = MAX_IMAGES - uploadedFiles.length;
        const filesToAdd = files.slice(0, availableSlots);
        alert(`最多只能上传${MAX_IMAGES}张图片！已为您选择前${filesToAdd.length}张图片。`);
        files = filesToAdd;
    }
    
    // 过滤图片文件
    const imageFiles = [];
    const nonImageFiles = [];
    
    for (const file of files) {
        if (file.type.startsWith('image/')) {
            if (file.size <= MAX_FILE_SIZE) {
                imageFiles.push(file);
            } else {
                alert(`文件${file.name}过大（超过5MB），已忽略！`);
            }
        } else {
            nonImageFiles.push(file.name);
        }
    }
    
    // 提示非图片文件
    if (nonImageFiles.length > 0) {
        alert(`以下文件不是图片格式，已忽略：\n${nonImageFiles.join('\n')}`);
    }
    
    if (imageFiles.length === 0) {
        alert('请选择图片文件！');
        return;
    }
    
    // 添加到已上传文件列表
    uploadedFiles = [...uploadedFiles, ...imageFiles];
    console.log('已上传文件总数:', uploadedFiles.length);
    
    // 更新预览
    updatePreview();
    
    // 更新分析按钮状态
    updateAnalyzeButton();
}

// 更新预览
function updatePreview() {
    console.log('更新预览...');
    
    // 清空预览容器
    previewContainer.innerHTML = '';
    
    // 隐藏/显示预览容器
    if (uploadedFiles.length === 0) {
        previewContainer.style.display = 'none';
        return;
    }
    previewContainer.style.display = 'grid';
    
    // 创建预览项
    for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];
        
        // 创建预览项
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        // 创建图片元素
        const img = document.createElement('img');
        img.alt = `预览 ${i + 1}`;
        img.style.objectFit = 'cover';
        img.style.width = '100%';
        img.style.height = '100%';
        
        // 加载图片
        const reader = new FileReader();
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
        
        // 创建移除按钮
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = '×';
        
        // 设置移除按钮样式
        removeBtn.style.position = 'absolute';
        removeBtn.style.top = '5px';
        removeBtn.style.right = '5px';
        removeBtn.style.width = '25px';
        removeBtn.style.height = '25px';
        removeBtn.style.borderRadius = '50%';
        removeBtn.style.border = 'none';
        removeBtn.style.background = 'rgba(255, 0, 0, 0.8)';
        removeBtn.style.color = 'white';
        removeBtn.style.fontSize = '16px';
        removeBtn.style.cursor = 'pointer';
        removeBtn.style.display = 'flex';
        removeBtn.style.alignItems = 'center';
        removeBtn.style.justifyContent = 'center';
        
        // 绑定移除事件
        removeBtn.addEventListener('click', () => {
            uploadedFiles.splice(i, 1);
            updatePreview();
            updateAnalyzeButton();
        });
        
        // 添加到预览项
        previewItem.appendChild(img);
        previewItem.appendChild(removeBtn);
        previewContainer.appendChild(previewItem);
    }
}

// 更新分析按钮状态
function updateAnalyzeButton() {
    console.log('更新分析按钮状态...');
    
    const canAnalyze = uploadedFiles.length >= 1;
    analyzeBtn.disabled = !canAnalyze;
    
    if (canAnalyze) {
        analyzeBtn.classList.remove('disabled');
    } else {
        analyzeBtn.classList.add('disabled');
    }
}

// 显示上传进度
function showProgress() {
    uploadProgress.classList.remove('hidden');
    progressBar.style.width = '0%';
    progressText.textContent = '准备上传...';
}

// 更新进度
function updateProgress(percent) {
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `上传中... ${percent}%`;
}

// 隐藏进度
function hideProgress() {
    uploadProgress.classList.add('hidden');
}

// 处理分析请求
function handleAnalyze() {
    if (uploadedFiles.length < 1) {
        alert('请至少上传1张图片！');
        return;
    }
    
    console.log('开始分析...');
    
    // 显示进度和加载状态
    showProgress();
    resultSection.classList.remove('hidden');
    resultContent.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>AI正在分析中，请稍候...</p>
        </div>
    `;
    
    // 模拟上传和分析过程
    let progress = 0;
    const interval = setInterval(() => {
        progress += 10;
        updateProgress(progress);
        
        if (progress >= 100) {
            clearInterval(interval);
            hideProgress();
            
            // 显示分析结果
            parseAndDisplayResult(mockAnalysisResult);
        }
    }, 150);
}

// 解析并显示分析结果
function parseAndDisplayResult(resultText) {
    console.log('显示分析结果...');
    
    const lines = resultText.split('\n');
    let html = '';
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line === '') continue;
        
        // 处理标题
        if (line.startsWith('## ')) {
            html += `<h2>${line.substring(3)}</h2>`;
        } else if (line.startsWith('### ')) {
            html += `<h3>${line.substring(4)}</h3>`;
        } 
        // 处理列表项
        else if (line.startsWith('- **') && line.includes('**:')) {
            const [key, value] = line.substring(2).split('**:', 2);
            html += `<p><strong>${key}:</strong>${value}</p>`;
        } else if (line.startsWith('- ')) {
            // 检查是否是列表的开始
            if (i > 0 && !lines[i-1].startsWith('- ')) {
                html += '<ul>';
            }
            html += `<li>${line.substring(2)}</li>`;
            // 检查是否是列表的结束
            if (i < lines.length - 1 && !lines[i+1].startsWith('- ')) {
                html += '</ul>';
            }
        } 
        // 处理普通文本
        else {
            html += `<p>${line}</p>`;
        }
    }
    
    resultContent.innerHTML = html;
}

// 重新开始
function handleRestart() {
    console.log('重新开始...');
    
    // 重置状态
    uploadedFiles = [];
    
    // 隐藏结果区域
    resultSection.classList.add('hidden');
    
    // 重置预览
    updatePreview();
    
    // 更新分析按钮
    updateAnalyzeButton();
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initApp);
