# 校对功能快速参考

## 用户使用指南

### 如何使用校对功能

#### 方式 1：校对选中文本
1. 在网页上选中想要校对的文本
2. 浮动工具栏会自动出现
3. 点击"校对"按钮（最右边的按钮，校对/检查图标）
4. 等待 AI 返回校对结果
5. 查看结果中的问题统计和修正建议

#### 方式 2：校对整个页面（未来功能）
- 可以通过右键菜单选择"校对此页面"
- 系统会自动提取页面主要内容进行校对

### 校对结果包含内容

校对结果通常包括：

```
**问题统计:**
- 语法错误: 2
- 拼写错误: 1
- 标点符号错误: 1
- 重复词汇: 0
- 用词不当: 1

**详细修正:**
[原文]
↓
[修正后的文本]

[具体问题说明]
```

### 校对后的操作

- **复制结果**：点击"复制结果"按钮复制修正后的文本
- **替换文本**：如果在可编辑字段中选中文本，可以点击"替换"按钮
- **继续对话**：点击"对话"按钮在侧边栏继续讨论
- **重试**：点击"重试"按钮重新校对

## 开发者参考

### 核心文件结构

```
content/toolbar/
├── actions.js                    # 校对逻辑处理
├── dispatch.js                   # 校对动作分发
├── events.js                     # 校对按钮事件
├── i18n.js                       # 校对文本和提示词
├── icons.js                      # 校对图标
├── templates.js                  # 校对按钮 HTML
├── utils/
│   └── page_extractor.js        # 网页文本提取
└── view/
    └── index.js                  # 按钮元素缓存
```

### 关键类和方法

#### PageTextExtractor (page_extractor.js)
```javascript
// 提取页面文本
PageTextExtractor.extractPageText()

// 提取主要内容
PageTextExtractor.extractMainContent()

// 智能提取（优先选中文本，其次主要内容）
PageTextExtractor.extractText(preferSelected = true)

// 获取页面标题
PageTextExtractor.getPageTitle()

// 获取页面 URL
PageTextExtractor.getPageUrl()
```

#### ToolbarActions (actions.js)
```javascript
// 处理快速操作（包括校对）
handleQuickAction(actionType, selection, rect, model, mousePoint)

// 处理页面校对
handlePageProofread(rect, model)
```

### 消息流

```
用户点击校对按钮
    ↓
dispatch.js: case 'proofread'
    ↓
actions.js: handleQuickAction('proofread', ...)
    ↓
构建校对提示词
    ↓
发送 QUICK_ASK 消息到后台
    ↓
background/index.js 处理
    ↓
调用 Gemini API
    ↓
返回结果到 content script
    ↓
在 UI 中显示结果
```

### 添加新的校对选项

如果要添加新的校对选项（例如"仅检查拼写"），需要：

1. 在 `i18n.js` 中添加新的提示词
2. 在 `dispatch.js` 中添加新的 case
3. 在 `actions.js` 中处理新的 actionType
4. 在 `templates.js` 中添加新按钮（可选）

### 自定义校对提示词

编辑 `content/toolbar/i18n.js` 中的 `prompts.proofread` 函数：

```javascript
proofread: (text) => isZh ?
    `你的自定义中文提示词...\n\n"${text}"` :
    `Your custom English prompt...\n\n"${text}"`
```

## 故障排除

### 校对按钮不显示
- 检查 manifest.json 中是否包含所有必要的脚本
- 检查浏览器控制台是否有错误信息
- 重新加载扩展

### 校对结果为空
- 检查网络连接
- 检查 Gemini API 配置
- 查看后台服务日志

### 文本提取不工作
- 检查 page_extractor.js 是否正确加载
- 某些网站可能有特殊的 DOM 结构，需要调整选择器

## 性能考虑

- 文本限制为 10,000 字符以避免 API 超时
- 文本提取使用 DOM 克隆以避免修改原始页面
- 异步处理以保持 UI 响应性

## 安全考虑

- 校对文本通过 Chrome 消息 API 传输（安全）
- 不存储用户校对的文本
- 所有处理都在用户浏览器中进行

## 未来改进

1. [ ] 添加右键菜单支持
2. [ ] 添加快捷键支持
3. [ ] 支持自定义校对规则
4. [ ] 添加校对历史记录
5. [ ] 支持多语言校对
6. [ ] 添加校对统计分析
7. [ ] 集成拼写检查器
8. [ ] 支持自定义词典

## 相关文档

- [完整实现文档](./PROOFREAD_FEATURE.md)
- [Gemini Nexus 主文档](./README.md)
- [Chrome Extension API 文档](https://developer.chrome.com/docs/extensions/)
