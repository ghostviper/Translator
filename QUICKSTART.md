# 快速开始指南

## 立即使用（3步）

### 1️⃣ 加载扩展

1. 打开Chrome浏览器
2. 地址栏输入：`chrome://extensions/`
3. 打开右上角的"开发者模式"开关
4. 点击"加载已解压的扩展程序"
5. 选择 `Translator` 文件夹

### 2️⃣ 配置API

点击扩展图标 → 点击"⚙️ API 设置" → 填写：

```
API 地址: https://api.openai.com/v1/chat/completions
API Key: 你的OpenAI API密钥
模型: gpt-3.5-turbo
```

> 💡 也支持其他兼容OpenAI格式的API（如Azure OpenAI、Claude等）

### 3️⃣ 开始翻译

- **方式一**：点击网页上的紫色浮动按钮
- **方式二**：点击浏览器工具栏的扩展图标
- **方式三**：选中文本 → 右键 → "翻译选中文本"

## 使用技巧

### 口语模式 vs 书面语模式

- **口语模式**：适合聊天、日常对话
  - 输入："How are you?"
  - 输出："你好吗？"（自然口语）

- **书面语模式**：适合正式文档
  - **商务场景**：商业邮件、报告
  - **日常场景**：一般性书面文字
  - **技术场景**：技术文档、代码注释

### 快捷键

- 输入框内按 `Ctrl + Enter` 快速翻译
- 翻译结果自动复制到剪贴板

### 语言自动检测

设置源语言为"自动检测"，扩展会：
- 检测到英文 → 自动翻译成中文
- 检测到中文 → 自动翻译成英文

## 常见问题

**Q: 翻译失败怎么办？**
- 检查API配置是否正确
- 检查API密钥余额
- 按F12查看控制台错误信息

**Q: 浮动按钮太碍事？**
- 可以拖动到屏幕边缘任意位置
- 会自动吸附到左右边缘

**Q: 支持哪些语言？**
- 中文、英语、日语、韩语、法语、德语、西班牙语、俄语

**Q: 费用多少？**
- 使用OpenAI API会产生费用，具体见OpenAI定价页面
- 可以使用其他便宜的API服务

## 项目文件说明

已生成的完整文件：

```
Translator/
├── manifest.json              ✅ Chrome扩展配置
├── popup/
│   ├── popup.html            ✅ 翻译界面
│   ├── popup.css             ✅ 界面样式
│   └── popup.js              ✅ 界面逻辑
├── content/
│   ├── content.js            ✅ 浮动按钮
│   └── content.css           ✅ 按钮样式
├── background/
│   └── background.js         ✅ 后台服务
├── assets/
│   ├── icon16.png            ✅ 已生成
│   ├── icon48.png            ✅ 已生成
│   └── icon128.png           ✅ 已生成
└── utils/
    ├── iconGenerator.html    ✅ 浏览器版图标生成器
    ├── generateIcons.js      ✅ Node.js图标生成器
    └── generateIconsPython.py ✅ Python图标生成器
```

## 下一步

- 详细文档请查看 `README.md`
- 修改代码后在 `chrome://extensions/` 点击刷新
- 贡献代码请提交Pull Request

祝使用愉快！🎉
