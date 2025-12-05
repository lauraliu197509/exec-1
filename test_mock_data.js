// 测试用的模拟数据脚本
// 将此脚本替换script.js使用，可以在没有后端服务的情况下查看模拟结果

// 全局变量
let uploadedFiles = [];

// DOM元素
const restartBtn = document.getElementById('restartBtn');
const dropArea = document.getElementById('dropArea');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const previewContainer = document.getElementById('previewContainer');
const analyzeBtn = document.getElementById('analyzeBtn');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const uploadProgress = document.querySelector('.upload-progress');
const resultContent = document.getElementById('resultContent');
const resultSection = document.getElementById('resultSection');

// 初始化事件监听
function initEventListeners() {
    // 图片上传事件
    browseBtn.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', handleFileSelect);
    
    // 拖拽事件
    dropArea.addEventListener('dragover', handleDragOver);
    dropArea.addEventListener('dragleave', handleDragLeave);
    dropArea.addEventListener('drop', handleDrop);
    
    // 分析按钮事件
    analyzeBtn.addEventListener('click', handleAnalyze);
    
    // 重新分析按钮事件
    restartBtn.addEventListener('click', () => {
        // 重置页面状态
        uploadedFiles = [];
        updatePreview();
        resultSection.classList.add('hidden');
        resultContent.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
                <p>AI正在分析中，请稍候...</p>
            </div>
        `;
    });
}

// 文件选择处理
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

// 拖拽处理
function handleDragOver(e) {
    e.preventDefault();
    dropArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    dropArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    dropArea.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
}

// 处理上传的文件
function processFiles(files) {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        alert('请选择图片文件！');
        return;
    }
    
    uploadedFiles = [...uploadedFiles, ...imageFiles];
    updatePreview();
}

// 更新预览
function updatePreview() {
    previewContainer.innerHTML = '';
    
    uploadedFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = e.target.result;
            img.alt = `预览 ${index + 1}`;
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-btn';
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', () => {
                uploadedFiles.splice(index, 1);
                updatePreview();
            });
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            previewContainer.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
    
    // 更新分析按钮状态
    analyzeBtn.disabled = uploadedFiles.length < 5;
    if (uploadedFiles.length < 5) {
        analyzeBtn.classList.add('disabled');
    } else {
        analyzeBtn.classList.remove('disabled');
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

// 处理分析请求 - 使用模拟数据
async function handleAnalyze() {
    if (uploadedFiles.length < 5) {
        alert('请至少上传5张图片！');
        return;
    }
    
    showProgress();
    resultSection.classList.remove('hidden');
    resultContent.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>AI正在分析中，请稍候...</p>
        </div>
    `;
    
    try {
        // 模拟上传进度
        updateProgress(20);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        updateProgress(50);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        updateProgress(80);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        updateProgress(100);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        hideProgress();
        
        // 使用模拟分析结果
        const mockAnalysis = "性格分析：TA是一个开朗活泼、积极向上的人，喜欢分享生活中的美好瞬间。\n\n兴趣爱好：热爱旅行和美食，喜欢探索不同的地方和文化，对户外运动也有一定兴趣。\n\n生活方式：生活规律，注重生活品质，喜欢追求新鲜事物，社交圈比较广泛。\n\n价值观：重视真诚和善良，关注个人成长，追求内心的平静和满足感。\n\n情感状态：目前情感状态稳定，心态积极乐观，可能处于单身状态。\n\n交往建议：1. 从兴趣爱好入手寻找共同话题；2. 真诚赞美TA分享的内容；3. 邀请一起参加户外活动或美食探店；4. 保持积极乐观的心态；5. 耐心倾听TA的想法和感受。";
        
        // 解析并显示分析结果
        parseAndDisplayResult(mockAnalysis);
        
    } catch (error) {
        hideProgress();
        resultContent.innerHTML = `<p class="error">分析过程中出错：${error.message}</p>`;
        console.error('错误详情：', error);
    }
}

// 解析并显示分析结果
function parseAndDisplayResult(analysisText) {
    // 简单的文本解析，将豆包返回的结果转换为结构化数据
    const sections = {
        '性格分析': '',
        '兴趣爱好': '',
        '生活方式': '',
        '价值观': '',
        '情感状态': '',
        '交往建议': ''
    };
    
    let currentSection = '';
    
    const lines = analysisText.split('\n');
    
    lines.forEach(line => {
        line = line.trim();
        if (!line) return;
        
        // 检查是否是标题行
        for (const section in sections) {
            if (line.startsWith(section)) {
                currentSection = section;
                // 提取标题后的内容（如果有的话）
                const content = line.substring(section.length).trim();
                if (content && content !== ':') {
                    sections[currentSection] = content;
                }
                return;
            }
        }
        
        // 如果是内容行，添加到当前section
        if (currentSection) {
            if (sections[currentSection]) {
                sections[currentSection] += '\n' + line;
            } else {
                sections[currentSection] = line;
            }
        }
    });
    
    // 构建HTML显示
    let html = '';
    for (const section in sections) {
        if (sections[section]) {
            html += `
                <div class="analysis-section">
                    <h3>${section}</h3>
                    <p>${sections[section]}</p>
                </div>
            `;
        }
    }
    
    resultContent.innerHTML = html;
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initEventListeners);
