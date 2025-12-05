# 朋友圈五宫格应用故障排除脚本
# 用于诊断和修复常见问题

import os
import sys
import subprocess
import time
import json

def check_environment():
    """检查环境配置"""
    print("=== 环境配置检查 ===")
    
    # 检查Python版本
    python_version = sys.version
    print(f"Python版本: {python_version}")
    
    # 检查当前目录
    print(f"当前工作目录: {os.getcwd()}")
    
    # 检查必要文件是否存在
    required_files = ['app.py', 'index.html', 'script.js', 'style.css', 'requirements.txt', '.env']
    for file in required_files:
        if os.path.exists(file):
            print(f"✓ {file} - 存在")
        else:
            print(f"✗ {file} - 不存在")
    
    # 检查.env文件内容
    if os.path.exists('.env'):
        with open('.env', 'r') as f:
            env_content = f.read()
            if 'your_ark_api_key_here' in env_content:
                print("✗ API密钥 - 仍为默认值，请修改.env文件")
            else:
                print("✓ API密钥 - 已配置")
    
    print()

def check_dependencies():
    """检查依赖是否安装"""
    print("=== 依赖检查 ===")
    
    dependencies = ['flask', 'flask_cors', 'volcenginesdkarkruntime', 'pillow', 'python_dotenv']
    
    for dep in dependencies:
        try:
            __import__(dep.replace('_', '.'))
            print(f"✓ {dep} - 已安装")
        except ImportError:
            print(f"✗ {dep} - 未安装")
    
    print()

def test_api_key():
    """测试API密钥是否有效"""
    print("=== API密钥测试 ===")
    
    if not os.path.exists('.env'):
        print("✗ .env文件不存在")
        return False
    
    # 读取API密钥
    with open('.env', 'r') as f:
        for line in f:
            if line.startswith('ARK_API_KEY='):
                api_key = line.strip().split('=', 1)[1]
                if api_key == 'your_ark_api_key_here':
                    print("✗ API密钥是默认值，请修改为实际密钥")
                    return False
                else:
                    print("✓ API密钥已设置（不显示具体内容）")
                    return True
    
    print("✗ .env文件中未找到ARK_API_KEY")
    return False

def run_fix():
    """执行修复操作"""
    print("=== 执行修复 ===")
    
    # 安装依赖
    print("正在安装依赖...")
    result = subprocess.run([sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt'], 
                           capture_output=True, text=True)
    
    if result.returncode == 0:
        print("✓ 依赖安装成功")
    else:
        print("✗ 依赖安装失败")
        print("错误信息:")
        print(result.stderr)
        return False
    
    print()
    return True

def test_backend_startup():
    """测试后端服务启动"""
    print("=== 后端服务启动测试 ===")
    
    # 创建一个简化的测试脚本
    test_script = '''
import sys
sys.path.append('.')
try:
    from app import app
    print("✓ Flask应用创建成功")
except Exception as e:
    print(f"✗ Flask应用创建失败: {e}")
    sys.exit(1)
'''
    
    with open('test_app_import.py', 'w') as f:
        f.write(test_script)
    
    # 运行测试脚本
    result = subprocess.run([sys.executable, 'test_app_import.py'], capture_output=True, text=True)
    os.remove('test_app_import.py')
    
    print(result.stdout)
    if result.stderr:
        print("错误信息:")
        print(result.stderr)
    
    return result.returncode == 0

def main():
    """主函数"""
    print("朋友圈五宫格应用故障排除工具")
    print("=" * 40)
    print()
    
    # 执行检查
    check_environment()
    check_dependencies()
    
    # 执行修复
    if run_fix():
        test_api_key()
        test_backend_startup()
    
    print("=" * 40)
    print("故障排除完成！")
    print()
    print("后续步骤：")
    print("1. 确保.env文件中的ARK_API_KEY已替换为实际密钥")
    print("2. 运行 'python app.py' 启动后端服务")
    print("3. 在浏览器中打开 index.html")
    print()
    print("如果问题仍然存在，请检查：")
    print("- 网络连接是否正常")
    print("- 防火墙是否阻止了5000端口")
    print("- API密钥是否有效")

if __name__ == '__main__':
    main()
