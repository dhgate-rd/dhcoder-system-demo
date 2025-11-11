# 调试指南

## 如何查看 API 响应格式

### 1. 打开浏览器开发者工具

在浏览器中按 `F12` 或右键选择"检查"打开开发者工具。

### 2. 查看 Console 控制台

页面已经添加了详细的调试日志，你可以在控制台看到：

```
=== 开始加载需求 ===
状态: published

=== API 原始响应 ===
response: {...}
response 类型: object
response.code: 0
response.data: {...}

使用标准格式，items 数量: 3

=== 设置需求数据完成 ===
需求列表: [...]
```

### 3. 查看 Network 网络面板

切换到 Network（网络）标签：
- 找到 `/api/demands` 请求
- 点击查看详情
- 切换到 Response（响应）标签查看原始响应数据

## 常见响应格式

### 格式 1：标准格式（带 code）
```json
{
  "code": 0,
  "message": "Success",
  "data": {
    "items": [...],
    "total": 4,
    "page": 1,
    "limit": 20
  }
}
```

### 格式 2：简化格式（无 code）
```json
{
  "data": {
    "items": [...],
    "total": 4,
    "page": 1,
    "limit": 20
  }
}
```

### 格式 3：直接返回数组
```json
[
  {...},
  {...}
]
```

## 页面处理逻辑

页面代码已经优化为可以自动识别和处理多种响应格式：

```typescript
let items: Demand[] = [];

if (response?.code === 0 && response?.data?.items) {
  // 标准格式: { code: 0, data: { items: [...] } }
  items = response.data.items;
} else if (Array.isArray(response?.data?.items)) {
  // 数据在 data.items 中
  items = response.data.items;
} else if (Array.isArray(response?.data)) {
  // 数据直接在 data 中
  items = response.data;
} else if (Array.isArray(response)) {
  // 响应本身就是数组
  items = response;
} else {
  console.error('未知的响应格式:', response);
}
```

## 常见问题排查

### 问题 1: 页面显示"暂无需求"但实际有数据

**排查步骤：**
1. 打开控制台查看日志
2. 检查 `API 原始响应` 部分
3. 查看 `response.data` 的结构
4. 确认是否匹配上述任一格式

**可能原因：**
- API 返回格式不符合预期
- 数据嵌套层级不对
- 状态筛选条件不匹配

### 问题 2: 看到 "code 等异常"

**可能原因：**
- 响应拦截器配置问题
- API 接口返回格式不一致

**解决方法：**
1. 查看控制台日志中的 `response.code`
2. 如果是 `undefined`，说明响应中没有 code 字段
3. 页面已优化为可以处理无 code 的情况

### 问题 3: 删除操作没有反应

**排查步骤：**
1. 查看控制台的"删除响应"日志
2. 检查响应格式
3. 确认是否有错误提示

**可能原因：**
- 删除接口返回格式与预期不符
- 权限问题
- 网络错误

## API 响应拦截器说明

当前配置 (`lib/api.ts`)：

```typescript
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;  // 直接返回响应体
  },
  (error: AxiosError) => {
    // 错误处理
    return Promise.reject(error);
  }
);
```

这意味着：
- 如果后端返回 `{ code: 0, data: {...} }`
- 前端收到的就是这个完整对象
- 可以通过 `response.code` 访问

## 调试技巧

### 1. 使用 console.log
页面已添加详细日志，查看控制台输出即可。

### 2. 使用 Network 面板
- 查看请求 URL 是否正确
- 查看请求参数是否正确
- 查看响应状态码
- 查看响应内容

### 3. 断点调试
在浏览器开发者工具中：
1. 切换到 Sources（源代码）标签
2. 找到对应的文件
3. 在需要调试的行号上点击设置断点
4. 刷新页面，代码会在断点处暂停
5. 查看变量值

### 4. React DevTools
安装 React Developer Tools 扩展：
- 查看组件状态
- 查看 props 传递
- 查看渲染性能

## 修改建议

如果你的 API 返回格式固定为某种格式，可以简化代码：

### 如果始终返回标准格式
```typescript
const response = await api.get('/demands', { params: { status, page: 1, limit: 20 } });
if (response.code === 0 && response.data?.items) {
  setDemands(response.data.items);
}
```

### 如果始终直接返回数组
```typescript
const response = await api.get('/demands', { params: { status, page: 1, limit: 20 } });
if (Array.isArray(response)) {
  setDemands(response);
}
```

### 如果需要统一格式
修改响应拦截器，统一处理为标准格式：

```typescript
api.interceptors.response.use(
  (response: AxiosResponse) => {
    const data = response.data;
    
    // 如果已经是标准格式，直接返回
    if (data.code !== undefined) {
      return data;
    }
    
    // 如果不是标准格式，包装为标准格式
    return {
      code: 0,
      message: 'Success',
      data: data
    };
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);
```

## 测试步骤

1. **清除缓存**
   - 按 `Ctrl+Shift+Delete`（或 `Cmd+Shift+Delete`）
   - 选择"清除缓存"
   - 刷新页面

2. **查看需求列表**
   - 访问 `/enterprise/demands`
   - 打开控制台查看日志
   - 切换不同的 Tab

3. **测试删除功能**
   - 点击删除按钮
   - 确认删除
   - 查看控制台日志

4. **检查数据显示**
   - 确认卡片显示正确
   - 确认数据完整
   - 确认交互正常

## 联系支持

如果问题依然存在，请提供：
1. 控制台完整日志
2. Network 面板的请求详情截图
3. 错误信息截图
4. 具体的操作步骤

这将帮助更快地定位和解决问题。
