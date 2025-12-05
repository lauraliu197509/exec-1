import requests
import json

# API端点
url = "https://ark.cn-beijing.volces.com/api/v3/chat/completions"

# 请求头
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer cd70047c-fd1c-45df-882a-ae29db31e4f3"
}

# 请求体
data = {
    "model": "doubao-seed-1-6-thinking-250715",
    "messages": [
        {
            "content": [
                {
                    "image_url": {
                        "url": "https://ark-project.tos-cn-beijing.ivolces.com/images/view.jpeg"
                    },
                    "type": "image_url"
                },
                {
                    "text": "图片主要讲了什么?",
                    "type": "text"
                }
            ],
            "role": "user"
        }
    ]
}

try:
    # 发送请求
    response = requests.post(url, headers=headers, data=json.dumps(data))
    
    # 检查响应状态
    if response.status_code == 200:
        # 解析响应
        result = response.json()
        
        # 提取分析结果
        if "choices" in result and len(result["choices"]) > 0:
            content = result["choices"][0]["message"]["content"]
            print("分析结果:")
            print(content)
        else:
            print("未找到分析结果")
    else:
        print(f"请求失败，状态码: {response.status_code}")
        print(f"错误信息: {response.text}")
        
except Exception as e:
    print(f"发生错误: {str(e)}")
