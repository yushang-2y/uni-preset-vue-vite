# API 连接问题解决方案

## 当前问题

测试显示后端 API 服务器 `https://jtvegngtedsa.sealoshzh.site/api` 无法访问，所有请求都返回 `ERR_CONNECTION_RESET` 错误。

## 解决方案

### 方案 1: 启动本地后端服务器（推荐用于开发）

如果您有本地后端服务器：

1. **修改 API 配置**
   
   编辑 `src/config/api.js`，将开发环境的 API 地址改为您的本地服务器：
   
   ```javascript
   development: 'http://localhost:3000/api',  // 或您的本地服务器地址
   ```

2. **微信小程序注意事项**
   
   ⚠️ **重要**：微信小程序不支持 `localhost`，需要使用：
   - 局域网 IP 地址（如：`http://192.168.1.100:3000/api`）
   - 或使用 `ngrok` 等工具创建内网穿透

3. **获取局域网 IP**
   
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```
   
   找到您的局域网 IP（通常是 `192.168.x.x`）

4. **修改配置使用局域网 IP**
   
   ```javascript
   development: 'http://192.168.1.100:3000/api',  // 替换为您的 IP
   ```

### 方案 2: 使用 Mock 数据（临时方案）

如果后端暂时无法访问，可以使用 Mock 数据：

1. 创建 Mock 服务
2. 或修改 API 调用，返回模拟数据用于开发

### 方案 3: 检查后端服务器状态

1. **检查后端服务是否运行**
   ```bash
   # 在浏览器中访问
   https://jtvegngtedsa.sealoshzh.site/api/health
   # 或使用 curl
   curl https://jtvegngtedsa.sealoshzh.site/api/health
   ```

2. **检查服务器日志**
   - 查看后端服务器日志，确认服务是否正常运行
   - 检查是否有错误或异常

3. **检查防火墙和网络**
   - 确认服务器防火墙允许访问
   - 检查网络连接是否正常
   - 确认域名解析是否正确

### 方案 4: 配置微信小程序合法域名

如果后端服务器正常运行，需要配置微信小程序合法域名：

1. **登录微信公众平台**
   - 进入小程序管理后台
   - 开发 -> 开发管理 -> 开发设置

2. **配置服务器域名**
   - 在"服务器域名"中添加：
     ```
     https://jtvegngtedsa.sealoshzh.site
     ```

3. **开发环境临时方案**
   - 在微信开发者工具中：
     - 详情 -> 本地设置
     - ✅ 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
   
   ⚠️ 注意：这只是开发环境的临时方案，正式发布前必须配置合法域名。

## 快速测试

运行以下命令测试 API 连接：

```bash
node check-api.js
```

## 当前配置

- **API 地址**: `https://jtvegngtedsa.sealoshzh.site/api`
- **状态**: ❌ 无法连接
- **错误**: `ERR_CONNECTION_RESET`

## 下一步

1. ✅ 已修复 URL 拼接问题（代码已更新）
2. ✅ 已添加超时和错误处理（代码已更新）
3. ✅ 已创建 API 配置文件（`src/config/api.js`）
4. ⚠️ **需要操作**: 检查后端服务器状态或配置本地开发环境

## 开发建议

### 开发环境配置示例

```javascript
// src/config/api.js
const config = {
  production: 'https://jtvegngtedsa.sealoshzh.site/api',
  development: 'http://192.168.1.100:3000/api',  // 局域网 IP
}
```

### 使用内网穿透工具（推荐）

如果需要在微信小程序中测试本地 API，推荐使用：

1. **ngrok** (https://ngrok.com/)
   ```bash
   ngrok http 3000
   # 会生成一个 https://xxx.ngrok.io 地址
   ```

2. **微信开发者工具代理**
   - 设置 -> 代理设置
   - 配置代理服务器地址

## 相关文件

- `src/config/api.js` - API 配置文件
- `src/api/request.js` - 请求封装
- `check-api.js` - API 连接测试脚本

