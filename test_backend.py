# 测试后端服务是否能正常启动
import subprocess
import time
import requests
import sys

# 尝试启动后端服务
print("正在尝试启动后端服务...")
server_process = subprocess.Popen([sys.executable, "app.py"], stdout=subprocess.PIPE, stderr=subprocess.PIPE)

# 等待服务启动
time.sleep(3)

# 检查服务是否在运行
if server_process.poll() is not None:
    # 服务已退出，打印错误信息
    print("后端服务启动失败！")
    error_output = server_process.stderr.read().decode('utf-8')
    print("错误信息：")
    print(error_output)
    
    # 检查是否是依赖问题
    if "ModuleNotFoundError" in error_output:
        print("\n可能是缺少依赖，请先运行：")
        print("pip install -r requirements.txt")
    elif "ARK_API_KEY" in error_output:
        print("\n可能是缺少API密钥，请在.env文件中配置ARK_API_KEY")
    
    sys.exit(1)

print("后端服务已启动，正在测试API响应...")

try:
    # 测试上传API
    test_url = "http://localhost:5000/api/upload"
    response = requests.get(test_url)
    print(f"上传API响应状态码：{response.status_code}")
    
    # 测试分析API
    test_url = "http://localhost:5000/api/analyze"
    response = requests.get(test_url)
    print(f"分析API响应状态码：{response.status_code}")
    
    print("\n后端服务测试完成！服务正在运行中。")
    print("你可以在浏览器中打开index.html文件使用应用了。")
    
    # 保持服务运行
    print("\n按Ctrl+C停止服务...")
    server_process.wait()
    
except requests.exceptions.ConnectionError:
    print("无法连接到后端服务！")
    print("可能的原因：")
    print("1. 端口5000已被占用")
    print("2. 服务启动失败")
    print("3. 防火墙阻止了连接")
    
    # 停止服务
    server_process.terminate()
    sys.exit(1)

finally:
    # 确保服务被终止
    if server_process.poll() is None:
        server_process.terminate()
