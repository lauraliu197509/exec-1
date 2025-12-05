import requests
import json

def check_github_repo(repo_owner, repo_name):
    """
    使用GitHub API检查仓库是否存在
    
    参数:
    repo_owner: 仓库所有者
    repo_name: 仓库名称
    
    返回:
    成功则返回仓库信息，失败则返回None
    """
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}"
    
    headers = {
        "Accept": "application/vnd.github.v3+json"
    }
    
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        print(f"仓库 {repo_owner}/{repo_name} 存在")
        return response.json()
    else:
        print(f"仓库 {repo_owner}/{repo_name} 不存在或无法访问: {response.status_code} - {response.text}")
        return None

def check_github_branch(repo_owner, repo_name, branch_name):
    """
    使用GitHub API检查分支是否存在
    
    参数:
    repo_owner: 仓库所有者
    repo_name: 仓库名称
    branch_name: 分支名称
    
    返回:
    成功则返回分支信息，失败则返回None
    """
    url = f"https://api.github.com/repos/{repo_owner}/{repo_name}/branches/{branch_name}"
    
    headers = {
        "Accept": "application/vnd.github.v3+json"
    }
    
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        print(f"分支 {branch_name} 存在")
        return response.json()
    else:
        print(f"分支 {branch_name} 不存在或无法访问: {response.status_code} - {response.text}")
        return None

if __name__ == "__main__":
    repo_owner = "lauraliu197509"
    repo_name = "exec-1"
    branch_name = "main"
    
    # 检查仓库是否存在
    repo_info = check_github_repo(repo_owner, repo_name)
    
    if repo_info:
        print(f"仓库描述: {repo_info.get('description', '无描述')}")
        print(f"默认分支: {repo_info.get('default_branch', '未知')}")
        print(f"创建时间: {repo_info.get('created_at', '未知')}")
        print(f"最后更新时间: {repo_info.get('updated_at', '未知')}")
        print(f"星标数: {repo_info.get('stargazers_count', 0)}")
        print(f"fork数: {repo_info.get('forks_count', 0)}")
        print(f"大小: {repo_info.get('size', 0)} KB")
        
    # 检查分支是否存在
    branch_info = check_github_branch(repo_owner, repo_name, branch_name)
    
    if branch_info:
        commit_sha = branch_info.get('commit', {}).get('sha', '未知')
        print(f"分支 {branch_name} 的最新提交SHA: {commit_sha}")
        
        # 获取本地最新提交的SHA
        import subprocess
        try:
            local_sha = subprocess.check_output(["git", "rev-parse", "HEAD"]).decode("utf-8").strip()
            print(f"本地最新提交SHA: {local_sha}")
            
            if local_sha == commit_sha:
                print("✅ 推送成功！本地提交与远程仓库一致")
            else:
                print("❌ 推送失败！本地提交与远程仓库不一致")
        except subprocess.CalledProcessError:
            print("无法获取本地提交SHA")