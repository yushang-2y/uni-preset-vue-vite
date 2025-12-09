# 客服功能后端 API 需求说明

## 概述

当前客服功能已实现前端部分，使用本地存储（`uni.setStorageSync`）临时保存客服信息。为了完整实现该功能，后端需要提供以下 API 接口。

---

## 需要实现的 API 接口

### 1. 获取客服信息

**接口地址：** `GET /admin/customer-service/config`

**权限要求：** 一级管理员（admin）

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "wechat": "客服微信号",
    "qrcode": "https://example.com/images/qrcode.jpg"
  },
  "message": "success"
}
```

**说明：**
- `wechat`: 客服微信号（字符串）
- `qrcode`: 客服微信二维码图片 URL（字符串，可选）

---

### 2. 更新客服信息

**接口地址：** `PUT /admin/customer-service/config`

**权限要求：** 一级管理员（admin）

**请求体：**
```json
{
  "wechat": "新的客服微信号",
  "qrcode": "https://example.com/images/new-qrcode.jpg"
}
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "wechat": "新的客服微信号",
    "qrcode": "https://example.com/images/new-qrcode.jpg"
  },
  "message": "更新成功"
}
```

**说明：**
- `wechat`: 必填，客服微信号
- `qrcode`: 可选，客服微信二维码图片 URL

---

### 3. 上传客服二维码图片

**接口地址：** `POST /admin/customer-service/upload-qrcode`

**权限要求：** 一级管理员（admin）

**请求方式：** `multipart/form-data`

**请求参数：**
- `file`: 图片文件（支持 JPG、PNG 格式）

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "url": "https://example.com/uploads/qrcode/1234567890.jpg",
    "filename": "qrcode_1234567890.jpg"
  },
  "message": "上传成功"
}
```

**说明：**
- 返回的 `url` 应该是一个完整的可访问图片 URL
- 建议图片尺寸：400x400 像素
- 建议文件大小限制：2MB

---

## 前端代码修改建议

当后端 API 准备好后，需要修改以下文件：

### 1. `src/api/user.js`

添加以下 API 函数：

```javascript
/**
 * 获取客服信息配置（一级管理员）
 */
export function getCustomerServiceConfig() {
  return get('/admin/customer-service/config')
}

/**
 * 更新客服信息配置（一级管理员）
 */
export function updateCustomerServiceConfig(data) {
  return put('/admin/customer-service/config', data)
}

/**
 * 上传客服二维码（一级管理员）
 */
export function uploadCustomerServiceQRCode(filePath) {
  const userStore = useUserStore()
  
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: apiConfig.baseUrl + '/admin/customer-service/upload-qrcode',
      filePath,
      name: 'file',
      header: {
        Authorization: userStore.token ? `Bearer ${userStore.token}` : ''
      },
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          if (data.code === 200 || data.success) {
            resolve(data)
          } else {
            reject(new Error(data.message || '上传失败'))
          }
        } catch (e) {
          reject(new Error('上传失败'))
        }
      },
      fail: reject
    })
  })
}
```

### 2. `src/pages/admin/customer-service-config.vue`

修改 `uploadQRCode` 函数：

```javascript
const uploadQRCode = async (filePath) => {
  uni.showLoading({
    title: '上传中...'
  })

  try {
    // 调用后端 API 上传
    const res = await userApi.uploadCustomerServiceQRCode(filePath)
    form.value.qrcode = res.data.url // 使用后端返回的 URL
    
    uni.hideLoading()
    uni.showToast({
      title: '上传成功',
      icon: 'success'
    })
  } catch (err) {
    uni.hideLoading()
    console.error('上传失败:', err)
    uni.showToast({
      title: err.message || '上传失败',
      icon: 'none'
    })
  }
}
```

修改 `handleSave` 函数：

```javascript
const handleSave = async () => {
  if (!form.value.wechat.trim()) {
    uni.showToast({
      title: '请输入客服微信号',
      icon: 'none'
    })
    return
  }

  saving.value = true

  try {
    // 调用后端 API 保存
    await userApi.updateCustomerServiceConfig({
      wechat: form.value.wechat,
      qrcode: form.value.qrcode
    })

    // 同步更新本地 store
    uiStore.setCustomerService(form.value.wechat, form.value.qrcode)

    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (err) {
    console.error('保存失败:', err)
    uni.showToast({
      title: err.message || '保存失败',
      icon: 'none'
    })
  } finally {
    saving.value = false
  }
}
```

修改 `onMounted` 函数，从后端加载配置：

```javascript
onMounted(async () => {
  // 权限检查：仅一级管理员
  if (!userStore.isPrimaryAdmin) {
    uni.showToast({
      title: '仅一级管理员可访问',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  // 从后端加载配置
  try {
    const res = await userApi.getCustomerServiceConfig()
    form.value = {
      wechat: res.data.wechat || '',
      qrcode: res.data.qrcode || ''
    }
    // 同步到本地 store
    uiStore.setCustomerService(form.value.wechat, form.value.qrcode)
  } catch (err) {
    console.error('加载配置失败:', err)
    // 如果后端接口未实现，使用本地存储作为降级方案
    uiStore.restoreFromStorage()
    form.value = {
      wechat: uiStore.customerService.wechat || '',
      qrcode: uiStore.customerService.qrcode || ''
    }
  }
})
```

### 3. `src/store/ui.js`

在 `restoreFromStorage` 方法中，可以添加从后端获取配置的逻辑：

```javascript
// 从本地加载配置
restoreFromStorage() {
  const cache = uni.getStorageSync('ui_visibility')
  if (cache && typeof cache === 'object') {
    Object.assign(this, cache)
    // 确保 customerService 结构完整
    if (!this.customerService || typeof this.customerService !== 'object') {
      this.customerService = {
        wechat: '',
        qrcode: ''
      }
    }
  }
},

// 从后端加载客服信息（可选）
async loadCustomerServiceFromServer() {
  try {
    const res = await userApi.getCustomerServiceConfig()
    this.customerService = {
      wechat: res.data.wechat || '',
      qrcode: res.data.qrcode || ''
    }
    // 同步到本地存储
    const cache = uni.getStorageSync('ui_visibility') || {}
    cache.customerService = this.customerService
    uni.setStorageSync('ui_visibility', cache)
  } catch (err) {
    console.error('从服务器加载客服信息失败:', err)
    // 降级到本地存储
    this.restoreFromStorage()
  }
}
```

### 4. `src/pages/game/order-create.vue`

在 `onMounted` 中，可以尝试从后端加载客服信息：

```javascript
onMounted(async () => {
  // 加载客服信息配置（优先从后端，降级到本地）
  try {
    await uiStore.loadCustomerServiceFromServer()
  } catch (err) {
    uiStore.restoreFromStorage()
  }
})
```

---

## 数据库设计建议

如果需要在数据库中存储客服信息，建议创建如下表结构：

```sql
CREATE TABLE customer_service_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  wechat VARCHAR(50) NOT NULL COMMENT '客服微信号',
  qrcode VARCHAR(500) COMMENT '客服二维码URL',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_config (id)
) COMMENT='客服信息配置表';
```

**说明：**
- 该表只需要一条记录
- `wechat` 字段必填
- `qrcode` 字段可选
- 更新时始终更新同一条记录

---

## 实现优先级

1. **高优先级：**
   - ✅ 更新客服信息接口 (`PUT /admin/customer-service/config`)
   - ✅ 获取客服信息接口 (`GET /admin/customer-service/config`)

2. **中优先级：**
   - 上传二维码图片接口 (`POST /admin/customer-service/upload-qrcode`)

3. **低优先级：**
   - 从后端自动加载客服信息到前端

---

## 当前实现状态

- ✅ 前端客服配置页面已完成
- ✅ 客服弹窗组件已完成
- ✅ 订单创建成功后显示客服弹窗已完成
- ⚠️ 后端 API 接口待实现（当前使用本地存储作为临时方案）

---

## 测试建议

1. **测试更新客服信息：**
   - 一级管理员登录
   - 进入"客服信息配置"页面
   - 输入客服微信号并上传二维码
   - 保存后验证是否正确保存

2. **测试显示客服弹窗：**
   - 用户下单成功后
   - 验证是否弹出客服信息弹窗
   - 验证客服微信号和二维码是否正确显示

3. **测试权限控制：**
   - 非一级管理员访问配置页面应被拒绝
   - 普通用户无法访问配置接口

---

## 注意事项

1. **图片存储：** 建议使用云存储服务（如 OSS、COS）存储二维码图片，返回可访问的 URL
2. **权限校验：** 所有接口必须验证用户身份和权限（一级管理员）
3. **数据验证：** 更新接口需要对 `wechat` 字段进行必填校验
4. **降级方案：** 前端已实现本地存储作为降级方案，后端接口未实现时仍可使用

---

如有问题，请参考前端代码中的注释和实现细节。

