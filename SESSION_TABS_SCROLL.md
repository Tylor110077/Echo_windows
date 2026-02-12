# Session标签横向滚动

## 问题描述
当有多个session时，标签会超出屏幕宽度，导致最后的session标签看不见。

## 解决方案

### 1. 添加横向滚动
在SessionTabs容器上添加`overflow-x: auto`，允许横向滚动。

### 2. 美化滚动条
使用CSS自定义滚动条样式：
- 高度：4px（细滚动条）
- 颜色：半透明绿色，与主题一致
- Hover效果：颜色加深

### 3. 自动滚动到当前session
当切换session时，自动滚动到当前选中的标签，确保始终可见。

## 实现细节

### 添加ref引用
```typescript
const containerRef = useRef<HTMLDivElement>(null);
const currentTabRef = useRef<HTMLDivElement>(null);
```

### 自动滚动效果
```typescript
useEffect(() => {
  if (currentTabRef.current && containerRef.current) {
    currentTabRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  }
}, [currentSessionId]);
```

### 滚动条样式
```css
.session-tabs-container::-webkit-scrollbar {
  height: 4px;
}
.session-tabs-container::-webkit-scrollbar-track {
  background: transparent;
}
.session-tabs-container::-webkit-scrollbar-thumb {
  background: rgba(46, 74, 41, 0.3);
  border-radius: 2px;
}
.session-tabs-container::-webkit-scrollbar-thumb:hover {
  background: rgba(46, 74, 41, 0.5);
}
```

## 使用体验

### 场景1: 5个session
1. 创建5个session
2. 标签会横向排列
3. 如果超出屏幕宽度，可以横向滚动
4. 滚动条在底部显示（4px高度）

### 场景2: 切换session
1. 按Ctrl+5切换到第5个session
2. 如果第5个session不在视野内
3. 自动平滑滚动到第5个session
4. 标签居中显示

### 场景3: 鼠标滚动
1. 鼠标悬停在session标签区域
2. 使用鼠标滚轮横向滚动
3. 或者拖动滚动条

## 视觉效果

### 滚动条
- **默认**：半透明绿色，不显眼
- **Hover**：颜色加深，更明显
- **高度**：4px，不占用太多空间

### 标签
- **宽度**：最大140px
- **间距**：2px
- **高度**：20px
- **文字**：超出部分显示省略号

### 动画
- **滚动**：平滑动画（smooth）
- **切换**：自动居中显示

## 优势

1. **不丢失标签**：所有session标签都可见
2. **自动定位**：切换时自动滚动到当前标签
3. **美观**：细滚动条，与主题一致
4. **流畅**：平滑滚动动画

## 测试

### 测试1: 创建多个session
1. 创建5个session
2. ✅ 所有标签都应该可见
3. ✅ 如果超出宽度，应该可以滚动

### 测试2: 切换session
1. 按Ctrl+1切换到第1个session
2. 按Ctrl+5切换到第5个session
3. ✅ 应该自动滚动到第5个session
4. ✅ 第5个session标签应该居中显示

### 测试3: 鼠标滚动
1. 鼠标悬停在session标签区域
2. 使用鼠标滚轮
3. ✅ 应该可以横向滚动

### 测试4: 滚动条样式
1. 滚动session标签
2. ✅ 应该看到底部有细滚动条
3. ✅ 鼠标悬停时颜色应该加深

## 相关文件
- `src/components/SessionTabs.tsx` - 添加滚动功能和自动定位

## 浏览器兼容性

### Webkit（Chrome、Edge、Safari）
✅ 完全支持，包括自定义滚动条样式

### Firefox
✅ 支持滚动功能，滚动条样式使用默认样式

### 其他浏览器
✅ 基本滚动功能都支持

## 未来改进

1. **触摸滑动**：在触摸设备上支持滑动切换
2. **键盘导航**：左右箭头键切换session
3. **拖拽排序**：拖拽标签改变顺序
4. **标签宽度自适应**：根据标题长度调整宽度
