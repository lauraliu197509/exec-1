// 全局变量
let uploadedFiles = [];
const MAX_IMAGES = 10; // 允许最多10张图片
const API_URL = 'http://localhost:5000/api/analyze';

// 模拟数据开关：true - 使用模拟数据，false - 使用真实API
const USE_MOCK_DATA = true;

// DOM元素 - 初始化为null，将在页面加载完成后获取
let restartBtn, dropArea, fileInput, browseBtn, previewContainer, analyzeBtn, progressBar, progressText, uploadProgress, resultContent, resultSection;

// 初始化DOM元素和事件监听
function initApp() {
    console.log('initApp - 开始初始化应用');
    
    // 获取DOM元素
    restartBtn = document.getElementById('restartBtn');
    dropArea = document.getElementById('dropArea');
    fileInput = document.getElementById('fileInput');
    browseBtn = document.getElementById('browseBtn');
    previewContainer = document.getElementById('previewContainer');
    analyzeBtn = document.getElementById('analyzeBtn');
    progressBar = document.getElementById('progressBar');
    progressText = document.getElementById('progressText');
    uploadProgress = document.querySelector('.upload-progress');
    resultContent = document.getElementById('resultContent');
    resultSection = document.getElementById('resultSection');
    
    // 验证DOM元素是否成功获取
    const elements = {
        restartBtn,
        dropArea,
        fileInput,
        browseBtn,
        previewContainer,
        analyzeBtn,
        progressBar,
        progressText,
        uploadProgress,
        resultContent,
        resultSection
    };
    
    let allElementsFound = true;
    for (const [name, element] of Object.entries(elements)) {
        if (!element) {
            console.error(`initApp - 无法找到DOM元素: ${name}`);
            allElementsFound = false;
        } else {
            console.log(`initApp - 成功找到DOM元素: ${name}`);
        }
    }
    
    if (allElementsFound) {
        console.log('initApp - 所有DOM元素获取成功');
    } else {
        console.error('initApp - 部分DOM元素获取失败');
    }
    
    // 初始化事件监听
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
    console.log('handleFileSelect - 文件选择事件触发');
    
    // 检查事件对象
    if (!e || !e.target || !e.target.files) {
        console.error('handleFileSelect - 事件对象或文件列表无效:', e);
        return;
    }
    
    const files = Array.from(e.target.files);
    console.log('handleFileSelect - 选择的文件数量:', files.length);
    console.log('handleFileSelect - 选择的文件详情:', files);
    
    // 清空文件输入，允许重复选择相同文件
    e.target.value = '';
    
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
    console.log('拖拽的文件数量:', files.length);
    console.log('拖拽的文件详情:', files);
    processFiles(files);
}

// 处理上传的文件
function processFiles(files) {
    console.log('开始处理文件，文件数量:', files.length);
    
    // 检查文件数量限制
    if (uploadedFiles.length + files.length > MAX_IMAGES) {
        // 只选择能上传的部分文件
        const availableSlots = MAX_IMAGES - uploadedFiles.length;
        const filesToAdd = files.slice(0, availableSlots);
        
        // 提示用户
        alert(`最多只能上传${MAX_IMAGES}张图片！已为您选择前${filesToAdd.length}张图片。`);
        
        // 处理选中的文件
        files = filesToAdd;
    }
    
    // 过滤图片文件
    const imageFiles = [];
    const nonImageFiles = [];
    
    for (const file of files) {
        if (file.type.startsWith('image/')) {
            // 检查文件大小（不超过5MB）
            if (file.size <= 5 * 1024 * 1024) {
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
    
    console.log('处理后的图片数量:', imageFiles.length);
    uploadedFiles = [...uploadedFiles, ...imageFiles];
    console.log('总图片数量:', uploadedFiles.length);
    
    updatePreview();
}

// 更新预览
function updatePreview() {
    console.log('开始更新预览，图片数量:', uploadedFiles.length);
    
    // 清空预览容器
    previewContainer.innerHTML = '';
    
    // 如果没有图片，隐藏预览容器
    if (uploadedFiles.length === 0) {
        previewContainer.style.display = 'none';
        return;
    }
    
    // 显示预览容器
    previewContainer.style.display = 'grid';
    
    // 重新创建索引，避免闭包问题
    for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];
        console.log('处理图片', i+1, ':', file.name);
        
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        const img = document.createElement('img');
        img.alt = `预览 ${i + 1}`;
        img.style.objectFit = 'cover';
        img.style.width = '100%';
        img.style.height = '100%';
        
        // 加载图片
        const reader = new FileReader();
        reader.onloadstart = () => {
            console.log('开始加载图片:', file.name);
        };
        reader.onload = (e) => {
            console.log('图片加载完成:', file.name);
            img.src = e.target.result;
        };
        reader.onerror = (error) => {
            console.error('图片加载失败:', error);
        };
        reader.readAsDataURL(file);
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = '×';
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
        
        // 避免闭包问题，使用立即执行函数
        (function(indexToRemove) {
            removeBtn.addEventListener('click', () => {
                console.log('移除图片索引:', indexToRemove);
                uploadedFiles.splice(indexToRemove, 1);
                updatePreview();
            });
        })(i);
        
        previewItem.appendChild(img);
        previewItem.appendChild(removeBtn);
        previewContainer.appendChild(previewItem);
    }
    
    // 更新分析按钮状态
    console.log('更新分析按钮状态，当前图片数量:', uploadedFiles.length);
    const canAnalyze = uploadedFiles.length >= 1; // 允许至少1张图片分析
    analyzeBtn.disabled = !canAnalyze;
    
    if (!canAnalyze) {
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

// 模拟分析数据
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

// 处理分析请求
async function handleAnalyze() {
    if (uploadedFiles.length < 1) {
        alert('请至少上传1张图片！');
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
    
    // 根据USE_MOCK_DATA设置决定是否使用模拟数据
    if (USE_MOCK_DATA) {
        // 模拟进度更新
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            updateProgress(progress);
            if (progress >= 100) {
                clearInterval(interval);
                hideProgress();
                parseAndDisplayResult(mockAnalysisResult);
            }
        }, 150);
        return;
    }
    
    try {
        // 1. 上传图片到后端
        const formData = new FormData();
        uploadedFiles.forEach(file => {
            formData.append('files', file);
        });
        
        updateProgress(20);
        
        const uploadResponse = await fetch('http://localhost:5000/api/upload', {
            method: 'POST',
            body: formData
        });
        
        if (!uploadResponse.ok) {
            throw new Error('图片上传失败');
        }
        
        const uploadData = await uploadResponse.json();
        updateProgress(50);
        
        // 2. 调用分析API
        const analyzeResponse = await fetch('http://localhost:5000/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                images: uploadData.images
            })
        });
        
        if (!analyzeResponse.ok) {
            throw new Error('分析请求失败');
        }
        
        const analyzeData = await analyzeResponse.json();
        updateProgress(100);
        
        hideProgress();
        
        // 解析并显示分析结果
        parseAndDisplayResult(analyzeData.analysis);
        
    } catch (error) {
        hideProgress();
        console.error('错误详情：', error);
        // 检查是否是网络连接问题
        if (error.message === 'Failed to fetch') {
            resultContent.innerHTML = `<p class="error">无法连接到后端服务，正在使用模拟数据展示...</p>`;
            // 使用模拟数据
            setTimeout(() => {
                parseAndDisplayResult(mockAnalysisResult);
            }, 500);
        } else {
            resultContent.innerHTML = `<p class="error">分析过程中出错：${error.message}</p>`;
        }
    }
}

// 解析并显示分析结果
function parseAndDisplayResult(analysisText) {
    // 检测并处理直接文本格式的分析结果
    let html = '';
    
    // 如果是直接文本格式（如用户截图所示）
    if (analysisText.includes('整体印象') && analysisText.includes('- **')) {
        // 分割为不同的分析部分
        const sections = analysisText.split(/\s*\n\s*---\s*\n\s*/);
        
        sections.forEach((section, index) => {
            section = section.trim();
            if (!section) return;
            
            // 处理带标题的分析部分
            if (section.includes(' - **')) {
                // 提取主标题
                const mainTitleMatch = section.match(/^([^-]+)/);
                if (mainTitleMatch) {
                    const mainTitle = mainTitleMatch[1].trim();
                    html += `<h3 class="analysis-subtitle">${mainTitle}</h3>`;
                    
                    // 提取并处理子标题和内容
                    const contentPart = section.substring(mainTitle.length).trim();
                    if (contentPart) {
                        // 分割子标题和内容
                        const subsections = contentPart.split(/\s*-\s*/);
                        
                        html += '<ul class="analysis-list">';
                        subsections.forEach(subsection => {
                            subsection = subsection.trim();
                            if (!subsection) return;
                            
                            // 将**加粗文本**转换为高亮（但不使用粗体）
                            subsection = subsection.replace(/\*\*(.*?)\*\*/g, '<span class="highlight">$1</span>');
                            html += `<li>${subsection}</li>`;
                        });
                        html += '</ul>';
                    }
                }
            } else if (section.includes('分析结果')) {
                // 跳过分析结果标题
                continue;
            } else {
                // 普通文本段落
                section = section.replace(/\*\*(.*?)\*\*/g, '<span class="highlight">$1</span>');
                html += `<p class="analysis-text">${section}</p>`;
            }
        });
    } else {
        // 原始的Markdown格式处理逻辑（备用）
        // 首先处理标题重复问题，移除内容中的"分析结果"标题
        let processedText = analysisText;
        if (processedText.startsWith('## 朋友圈图片分析')) {
            processedText = processedText.replace(/^## 朋友圈图片分析\s*##*\s*分析结果?\s*/i, '## 朋友圈图片分析\n');
        }
        
        // 分割文本为段落
        const paragraphs = processedText.split(/\n\s*\n/);
        
        paragraphs.forEach(paragraph => {
            paragraph = paragraph.trim();
            if (!paragraph) return;
            
            // 处理### 开头的标题
            if (paragraph.startsWith('###')) {
                const title = paragraph.replace(/^###\s*/, '');
                html += `<h3 class="analysis-subtitle">${title}</h3>`;
                return;
            }
            
            // 处理## 开头的主标题
            if (paragraph.startsWith('##')) {
                // 不再添加主标题，因为页面已经有了
                return;
            }
            
            // 处理普通文本段落
            // 将**加粗文本**转换为高亮
            paragraph = paragraph.replace(/\*\*(.*?)\*\*/g, '<span class="highlight">$1</span>');
            
            // 将- 开头的列表转换为<ul>格式
            if (paragraph.match(/^-\s/)) {
                const listItems = paragraph.split(/\n-\s/);
                html += '<ul class="analysis-list">';
                listItems.forEach(item => {
                    item = item.trim();
                    if (item) {
                        if (item.startsWith('- ')) {
                            item = item.substring(2);
                        }
                        html += `<li>${item}</li>`;
                    }
                });
                html += '</ul>';
            } else {
                // 普通段落
                html += `<p class="analysis-text">${paragraph}</p>`;
            }
        });
    }
    
    resultContent.innerHTML = html;
}

// 模拟分析结果（字符串格式，用于直接显示）

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);