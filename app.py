from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from PIL import Image
import io
import base64
from volcenginesdkarkruntime import Ark
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 初始化Flask应用
app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 初始化豆包大模型客户端
ark_client = Ark(
    api_key=os.environ.get("ARK_API_KEY"),
    base_url="https://ark.cn-beijing.volces.com/api/v3",
)

# 配置上传文件的保存路径
UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# 允许的图片格式
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def image_to_base64(image_file):
    """将图片文件转换为base64编码"""
    img = Image.open(image_file)
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG')
    img_str = base64.b64encode(buffer.getvalue()).decode('utf-8')
    return f"data:image/jpeg;base64,{img_str}"

@app.route('/api/upload', methods=['POST'])
def upload_files():
    """处理图片上传"""
    if 'files' not in request.files:
        return jsonify({'error': '没有文件被上传'}), 400
    
    files = request.files.getlist('files')
    
    if len(files) < 1:
        return jsonify({'error': '请至少上传1张图片'}), 400
    
    uploaded_images = []
    
    for file in files:
        if file and allowed_file(file.filename):
            # 转换为base64编码
            base64_img = image_to_base64(file)
            uploaded_images.append(base64_img)
        else:
            return jsonify({'error': '不支持的文件格式，请上传图片文件'}), 400
    
    return jsonify({'success': True, 'images': uploaded_images}), 200

@app.route('/api/analyze', methods=['POST'])
def analyze_friend_circle():
    """调用豆包大模型分析朋友圈内容"""
    data = request.get_json()
    
    if not data or 'images' not in data:
        return jsonify({'error': '没有图片数据'}), 400
    
    images = data['images']
    
    if len(images) < 1:
        return jsonify({'error': '请至少提供1张图片进行分析'}), 400
    
    try:
        # 构建请求消息
        messages = [
            {
                "role": "system",
                "content": "你是一个追求异性的高手，对于青春男女生的心理和外在表现，有非常强的洞察，也有一套很厉害的追求异性的技巧！擅长于输出简短但有效的分析和建议。"
            },
            {
                "role": "user",
                "content": [
                    {
                        "text": "请分析以下朋友圈截图，并生成一份详细的分析报告：",
                        "type": "text"
                    }
                ]
            }
        ]
        
        # 添加图片到消息
        for image in images:
            messages.append({
                "role": "user",
                "content": [
                    {
                        "image_url": {
                            "url": image
                        },
                        "type": "image_url"
                    }
                ]
            })
        
        # 调用豆包大模型
        completion = ark_client.chat.completions.create(
            model="doubao-seed-1-6-thinking-250715",
            messages=messages,
            max_tokens=2000,
            temperature=0.7
        )
        
        # 获取模型返回结果
        result = completion.choices[0].message.content
        
        return jsonify({'success': True, 'analysis': result}), 200
        
    except Exception as e:
        print(f"分析失败: {str(e)}")
        return jsonify({'error': f'分析失败: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)