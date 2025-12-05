// 简单的上传测试脚本
// 用于验证前端修复后的上传功能

// 模拟文件选择
function simulateFileSelect() {
    console.log('=== 测试上传功能 ===');
    
    // 创建一个模拟的图片文件
    const mockImage = new File(['mock image data'], 'test.jpg', { type: 'image/jpeg' });
    
    // 创建文件选择事件
    const event = new Event('change', { bubbles: true });
    Object.defineProperty(event, 'target', {
        value: {
            files: [mockImage]
        }
    });
    
    console.log('模拟选择文件:', mockImage.name);
    
    // 调用文件选择处理函数
    handleFileSelect(event);
}

// 模拟分析按钮点击
function simulateAnalyze() {
    console.log('\n=== 测试分析功能 ===');
    
    // 调用分析处理函数
    handleAnalyze();
}

// 测试结果验证
function verifyResults() {
    console.log('\n=== 验证结果 ===');
    
    // 检查图片是否被正确添加到上传列表
    if (uploadedFiles.length > 0) {
        console.log('✅ 图片上传成功，已添加到列表');
    } else {
        console.log('❌ 图片上传失败，未添加到列表');
    }
    
    // 检查分析按钮状态
    if (!analyzeBtn.disabled) {
        console.log('✅ 分析按钮状态正常');
    } else {
        console.log('❌ 分析按钮状态异常');
    }
}

// 运行测试
setTimeout(() => {
    console.log('页面加载完成，开始测试...');
    
    // 等待DOM元素加载完成
    if (typeof handleFileSelect === 'function' && typeof handleAnalyze === 'function') {
        // 1. 测试文件选择
        simulateFileSelect();
        
        // 2. 验证结果
        setTimeout(verifyResults, 500);
        
        // 3. 测试分析功能
        setTimeout(simulateAnalyze, 1000);
    } else {
        console.error('❌ 上传功能未加载完成');
    }
}, 1000);
