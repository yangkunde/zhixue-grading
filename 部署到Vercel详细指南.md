# 📦 部署到 Vercel 详细指南

## 🎯 目标

将智学网阅卷后端部署到 Vercel 免费云服务，获得一个公网 API 地址。

---

## 📋 准备工作

### 你需要：
- ✅ GitHub 账号（免费注册）
- ✅ 项目文件（完整版）
- ⏰ 约 20 分钟时间

---

## 第一步：创建 GitHub 仓库

### 1.1 登录 GitHub

访问：https://github.com

### 1.2 创建新仓库

1. 点击右上角的 **+** 号
2. 选择 **New repository**
3. 填写仓库信息：
   - **Repository name**: `zhixue-grading`（或其他你喜欢的名字）
   - **Description**: 智学网自动阅卷系统
   - **Public**: 选择 Public（公开）
   - **Add a README file**: 勾选
4. 点击 **Create repository**

### 1.3 上传项目文件

1. 在仓库页面，点击 **Add file** → **Upload files**
2. 把你的项目文件夹中的所有文件拖进去
3. **注意**：必须包含以下关键文件：
   - `package.json`
   - `src/` 文件夹
   - `.coze` 文件
   - 其他所有文件
4. 填写提交信息：
   - Commit message: `Initial commit`
5. 点击 **Commit changes**

---

## 第二步：连接 Vercel

### 2.1 注册 Vercel 账号

1. 访问：https://vercel.com/signup
2. 选择 **Continue with GitHub**
3. 使用你的 GitHub 账号登录
4. 完成注册（完全免费）

### 2.2 导入项目

1. 登录 Vercel 后，点击 **Add New...** → **Project**
2. 你会看到刚才创建的 GitHub 仓库
3. 点击 **Import**

### 2.3 配置项目

Vercel 会自动识别这是一个 Next.js 项目，会显示配置信息：

#### Framework Preset
- Next.js ✅

#### Root Directory
- `./`（保持默认）

#### Build Command
- `pnpm run build`（保持默认）

#### Output Directory
- `.next`（保持默认）

#### Install Command
- `pnpm install`（保持默认）

点击 **Deploy** 按钮

---

## 第三步：等待部署

1. Vercel 会自动构建和部署你的项目
2. 大约需要 2-5 分钟
3. 部署完成后，会显示一个链接

**复制这个链接**，例如：
```
https://zhixue-grading-xxx.vercel.app
```

---

## 第四步：获取 API 地址

你的后端 API 地址是：
```
https://zhixue-grading-xxx.vercel.app/api/grade
```

**注意**：
- 把 `zhixue-grading-xxx` 替换成你实际的域名
- 末尾添加 `/api/grade`

---

## 第五步：修改油猴脚本

### 5.1 打开油猴脚本编辑器

1. 在浏览器右上角点击 Tampermonkey 图标
2. 选择 **管理面板**
3. 找到 **"洋洋得意智障阅卷"** 脚本
4. 点击 **编辑**

### 5.2 修改 API 地址

找到这一行：
```javascript
const CONFIG = {
    apiBaseUrl: 'http://localhost:5000/api',
    defaultModel: 'doubao-seed-1-6-vision-250815',
    ...
};
```

把：
```javascript
apiBaseUrl: 'http://localhost:5000/api',
```

改成：
```javascript
apiBaseUrl: 'https://zhixue-grading-xxx.vercel.app/api',
```

**把 `zhixue-grading-xxx` 替换成你在第四步复制的实际域名**

### 5.3 保存脚本

1. 按 `Ctrl + S` 保存
2. 关闭编辑器

---

## 第六步：测试使用

### 6.1 打开智学网

访问：https://www.zhixue.com/

### 6.2 登录账号

登录你的智学网账号

### 6.3 使用阅卷功能

1. 页面左下角点击蓝色按钮 **"洋洋得意智障阅卷"**
2. 框选答题卡区域
3. 上传评分标准图片
4. 点击 **"开始阅卷"**

如果配置成功，会显示评分结果！

---

## ⚠️ 常见问题

### Q1: 部署失败，显示 "Build Error"

**原因**：项目文件不完整

**解决方法**：
1. 检查是否上传了 `package.json`
2. 检查是否上传了 `src/` 文件夹
3. 检查是否上传了 `.coze` 文件
4. 重新上传所有文件

---

### Q2: 部署成功，但 API 无法访问

**可能原因**：
- API 路由配置有问题
- 需要添加环境变量

**解决方法**：
在 Vercel 项目设置中添加环境变量（如果需要）

---

### Q3: 油猴脚本提示 "连接失败"

**检查清单**：
1. ✅ API 地址是否正确？
2. ✅ Vercel 部署是否成功？
3. ✅ API 地址末尾是否有 `/api`？
4. ✅ 使用的是 `https://` 而不是 `http://`？

---

### Q4: Vercel 免费额度够用吗？

**完全够用！**

Vercel 免费版提供：
- ✅ 每月 100GB 流量
- ✅ 无限部署次数
- ✅ 自动 HTTPS
- ✅ 全球 CDN

对于个人阅卷使用，**完全够用**。

---

## 🎉 完成！

现在你的智学网阅卷系统已经部署到云端了！

**优势**：
- ✅ 任何设备都能用
- ✅ 不占用本地资源
- ✅ 永久免费使用
- ✅ 自动 HTTPS 加密

**下次使用**：
1. 打开智学网
2. 直接使用阅卷功能
3. 无需任何其他操作

---

## 📞 需要帮助？

如果在部署过程中遇到问题，请告诉我：

1. **在哪一步卡住了？**
2. **错误信息是什么？**
3. **截图（如果有）**

我会帮你解决问题！
