import requests
import json
import os

def push_file_to_github(repo_owner, repo_name, file_path, file_content, branch, token=None):
    """
    使用GitHub API将文件推送到GitHub仓库
    
    参数:
    repo_owner: 仓库所有者
    repo_name: 仓库名称
    file_path: 文件在仓库中的路径
    file_content: 文件内容
    branch: 分支名称
    token: GitHub访问令牌（可选，如果仓库是公开的）
    
    返回:
    成功则返回True，失败则返回False
    """
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}/contents/{file_path}"
    
    headers = {
        "Accept": "application/vnd.github.v3+json",
        "Content-Type": "application/json"
    }
    
    if token:
        headers["Authorization"] = f"token {token}"
    
    # 检查文件是否存在
    response = requests.get(url, headers=headers, params={"ref": branch})
    
    data = {
        "message": f"Add/Update {file_path}",
        "content": file_content,
        "branch": branch
    }
    
    if response.status_code == 200:
        # 文件存在，需要更新
        existing_file = response.json()
        data["sha"] = existing_file["sha"]
        response = requests.put(url, headers=headers, data=json.dumps(data))
    elif response.status_code == 404:
        # 文件不存在，创建新文件
        response = requests.put(url, headers=headers, data=json.dumps(data))
    else:
        print(f"Error checking file existence: {response.status_code} - {response.text}")
        return False
    
    if response.status_code == 201 or response.status_code == 200:
        print(f"Successfully pushed {file_path} to GitHub")
        return True
    else:
        print(f"Error pushing {file_path} to GitHub: {response.status_code} - {response.text}")
        return False

def main():
    # 配置参数
    repo_owner = "lauraliu197509"
    repo_name = "AI-Coding-Practice"
    branch = "main"
    token = None  # 如果需要，可以在这里设置GitHub访问令牌
    
    # 遍历当前目录下的所有文件
    for root, dirs, files in os.walk("."):
        # 忽略.git目录和脚本本身
        if ".git" in root or root.startswith(".git"):
            continue
        if root == "." and "github_push.py" in files:
            files.remove("github_push.py")
        
        for file_name in files:
            local_file_path = os.path.join(root, file_name)
            # 将本地路径转换为仓库中的路径（去掉开头的"./"）
            repo_file_path = local_file_path[2:] if local_file_path.startswith("./") else local_file_path
            
            # 读取文件内容并转换为Base64
            with open(local_file_path, "rb") as f:
                file_content = f.read()
            
            # 使用base64编码文件内容
            import base64
            encoded_content = base64.b64encode(file_content).decode("utf-8")
            
            # 推送文件到GitHub
            push_file_to_github(repo_owner, repo_name, repo_file_path, encoded_content, branch, token)

if __name__ == "__main__":
    main()