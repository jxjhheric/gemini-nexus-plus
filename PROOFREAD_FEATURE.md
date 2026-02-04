# 校对功能实现文档

## 功能概述

为 Gemini Nexus 浏览器扩展添加了"校对"功能，用户可以对网页上的选中文本或提取的页面内容进行语法、拼写、标点符号、重复词汇和用词不当等常见问题的校对。

## 功能特性

### 1. **选中文本校对**
- 用户在网页上选中文本后，点击工具栏上的"校对"按钮
- 系统会对选中文本进行以下检查：
  - 语法错误
  - 拼写错误
  - 标点符号错误
  - 重复词汇
  - 用词不当

### 2. **网页内容校对**
- 通过 `PageTextExtractor` 工具自动从网页中提取主要文本内容
- 智能识别主要内容区域（main, article, [role="main"] 等）
- 自动过滤脚本、样式和导航等非内容元素
- 支持最多 10,000 个字符的内容校对

### 3. **多语言支持**
- 中文和英文提示词支持
- 校对结果格式支持双语标准

## 技术实现

### 修改的文件

#### 1. **content/toolbar/i18n.js**
- 添加校对相关的国际化字符串：
  - `proofread`: "校对" / "Proofread"
  - `prompts.proofread()`: 校对提示词
  - `loading.proofread`: "正在校对..." / "Proofreading..."
  - `inputs.proofread`: 校对输入占位符
  - `titles.proofread`: 校对标题

#### 2. **content/toolbar/icons.js**
- 添加校对图标 `PROOFREAD`：
  ```javascript
  PROOFREAD: `<svg...检查时钟图标</svg>`
  ```

#### 3. **content/toolbar/templates.js**
- 在工具栏模板中添加校对按钮：
  ```html
  <button class="btn" id="btn-proofread" title="${t.proofread}">${ICONS.PROOFREAD}</button>
  ```

#### 4. **content/toolbar/events.js**
- 为校对按钮添加事件监听：
  ```javascript
  this._add(buttons.proofread, 'mousedown', (e) => this.controller.actions.triggerAction(e, 'proofread'));
  ```

#### 5. **content/toolbar/view/index.js**
- 在元素缓存中添加校对按钮：
  ```javascript
  proofread: get('btn-proofread')
  ```

#### 6. **content/toolbar/dispatch.js**
- 添加校对动作处理：
  ```javascript
  case 'proofread':
      if (!this.controller.currentSelection) return;
      this.controller.lastSessionId = null;
      this.actions.handleQuickAction(actionType, ...);
      break;
  ```

#### 7. **content/toolbar/actions.js**
- 扩展 `handleQuickAction()` 方法支持校对
- 添加 `handlePageProofread()` 方法用于网页内容校对

#### 8. **content/toolbar/utils/page_extractor.js** (新文件)
- `PageTextExtractor` 类：
  - `extractPageText()`: 从整个页面提取文本
  - `extractMainContent()`: 提取主要内容区域
  - `extractText()`: 智能提取文本
  - `_cleanText()`: 清理和规范化文本
  - `_isValidContent()`: 验证内容有效性

#### 9. **manifest.json**
- 添加 `page_extractor.js` 到内容脚本列表

## 使用流程

### 流程 1：选中文本校对

1. 用户在网页上选中想要校对的文本
2. 浮动工具栏自动出现
3. 用户点击"校对"按钮（校对/Proofread 图标）
4. 系统发送校对请求到 Gemini API
5. AI 返回校对结果，包括：
   - 问题统计（语法、拼写、标点等）
   - 原文和修正文本对比
   - 详细的问题说明

### 流程 2：通过消息系统

```
user clicks proofread button
    ↓
trigger 'proofread' action in dispatch
    ↓
handleQuickAction('proofread', selectedText, rect, model)
    ↓
build proofread prompt
    ↓
show ask window with loading state
    ↓
send "QUICK_ASK" message with proofread prompt
    ↓
background service worker processes request
    ↓
send to Gemini API
    ↓
receive and display result
```

## 消息格式

### 发送到后台的消息

```javascript
{
    action: "QUICK_ASK",
    text: "请对以下文本进行校对...\n\n\"[用户选中的文本]\"",
    model: "gemini-2.5-flash"
}
```

## 校对提示词

### 中文提示词
```
请对以下文本进行校对，检查并修正以下问题：
1. 语法错误
2. 拼写错误
3. 标点符号错误
4. 重复词汇
5. 用词不当

请以以下格式输出结果：
**问题统计:**
- [问题类型]: [数量]

**详细修正:**
[原文]
↓
[修正后的文本]

[其他问题说明]
```

### 英文提示词
```
Please proofread the following text and correct these issues:
1. Grammar errors
2. Spelling errors
3. Punctuation errors
4. Repeated words
5. Word choice errors

Format your response as follows:
**Issue Summary:**
- [Issue type]: [Count]

**Detailed Corrections:**
[Original text]
↓
[Corrected text]

[Other issues explained]
```

## 特殊处理

### 1. 文本提取限制
- 默认限制网页文本为 10,000 字符
- 防止超出 API 限制

### 2. 文本清理
- 移除脚本和样式标签
- 移除导航、侧边栏等非内容元素
- 规范化空白符
- 限制连续换行符

### 3. 内容识别
- 优先识别主要内容容器（main, article 等）
- 如果主要内容不足 50 字符，回退到完整页面
- 支持多个选择器的智能匹配

## 样式和 UI

### 工具栏按钮
- 位置：在"总结"按钮之后
- 样式：与其他按钮一致
- 图标：校对/检查时钟图标
- 悬停提示：显示"校对" (中文) 或 "Proofread" (英文)

### 结果显示
- 在弹出窗口中显示 Markdown 格式的结果
- 支持复制、替换、继续对话等操作

## 错误处理

- 如果页面没有文本内容，显示错误消息
- 如果文本超过限制，自动截断到 10,000 字符
- 如果提取器不可用，回退到 `document.body.innerText`

## 扩展建议

1. **自定义校对选项**
   - 允许用户选择校对类型（仅语法、仅拼写等）
   - 自定义字符限制

2. **本地存储**
   - 保存校对历史
   - 保存常见错误模式

3. **快捷键**
   - 为校对功能添加快捷键
   - 例如：Ctrl+Shift+P

4. **右键菜单**
   - 在右键菜单中添加"校对此文本"选项
   - 在右键菜单中添加"校对页面"选项

## 测试检查清单

- [ ] 选中文本后，工具栏出现，校对按钮可见
- [ ] 点击校对按钮，提示窗口出现，显示加载状态
- [ ] Gemini API 返回校对结果
- [ ] 结果正确显示在结果区域
- [ ] 复制、替换等按钮可以正常工作
- [ ] 中文和英文文本都能正确校对
- [ ] 网页文本提取工作正常
- [ ] 错误处理正确（无内容时显示错误）

## 依赖关系

- Gemini API (后台服务处理)
- Chrome Extension API (消息传递)
- DOM Selection API (文本选择)
- Markdown 渲染器 (沙箱)

## 版本信息

- Gemini Nexus: v4.2.3
- 添加日期：2026-02-04
- 功能状态：实现完成，等待测试

## 更改总结

总共修改/创建了 9 个文件：
1. i18n.js - 添加国际化字符串
2. icons.js - 添加校对图标
3. templates.js - 添加模板按钮
4. events.js - 添加事件绑定
5. view/index.js - 添加按钮缓存
6. dispatch.js - 添加动作处理
7. actions.js - 添加校对逻辑
8. page_extractor.js - 新建文本提取模块
9. manifest.json - 更新脚本加载
