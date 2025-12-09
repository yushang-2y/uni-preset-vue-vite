# 接单员等级功能后端 API 需求说明

## 概述

当前已实现前端接单员等级系统，包括等级设置、时间差配置、订单过滤和接单限制。后端需要提供相应的 API 接口支持。

---

## 一、接单员等级 API

### 1. 设置接单员等级

**接口地址：** `POST /admin/order-taker/{userId}/level`

**权限要求：** 一级管理员（admin）或二级管理员（sub_admin）

**请求体：**
```json
{
  "level": "gold"  // "gold" | "silver" | "bronze"
}
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "userId": "用户ID",
    "level": "gold",
    "levelName": "金牌"
  },
  "message": "设置成功"
}
```

---

### 2. 获取接单员列表（需要包含等级信息）

**接口地址：** `GET /admin/order-takers`

**权限要求：** 一级管理员或二级管理员

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "用户ID",
        "username": "接单员用户名",
        "phone": "手机号",
        "number": 1,
        "level": "gold",           // 新增：接单员等级
        "levelName": "金牌",       // 新增：等级名称
        "createdAt": "创建时间"
      }
    ],
    "total": 10
  }
}
```

---

## 二、等级时间差配置 API

### 1. 获取等级时间差配置

**接口地址：** `GET /admin/order-taker/level-delay-config`

**权限要求：** 一级管理员或二级管理员

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "gold": 0,      // 金牌延迟时间（分钟）
    "silver": 5,    // 银牌延迟时间（分钟）
    "bronze": 10    // 铜牌延迟时间（分钟）
  },
  "message": "success"
}
```

---

### 2. 更新等级时间差配置

**接口地址：** `POST /admin/order-taker/level-delay-config`

**权限要求：** 一级管理员或二级管理员

**请求体：**
```json
{
  "gold": 0,      // 金牌延迟时间（分钟）
  "silver": 5,    // 银牌延迟时间（分钟）
  "bronze": 10    // 铜牌延迟时间（分钟）
}
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "gold": 0,
    "silver": 5,
    "bronze": 10
  },
  "message": "更新成功"
}
```

---

## 三、订单列表 API（需要支持等级过滤）

### 1. 获取订单列表（接单员视图）

**接口地址：** `GET /game/orders`

**权限要求：** 接单员（order_taker）

**请求参数：**
```
?role=order_taker&status=pending&page=1&pageSize=50
```

**后端处理逻辑：**
1. 根据当前接单员的等级，查询对应的时间差配置
2. 过滤订单：
   - 计算订单创建时间 + 时间差
   - 只有 `订单创建时间 + 时间差 <= 当前时间` 的订单才返回
   - 金牌（0分钟）：立即看到所有订单
   - 银牌（5分钟）：只能看到5分钟前创建的订单
   - 铜牌（10分钟）：只能看到10分钟前创建的订单

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "订单ID",
        "orderNo": "订单号",
        "amount": 100,
        "commissionRate": 15,
        "orderTakerAmount": 85,  // 接单员看到的金额
        "status": "pending",
        "createdAt": "订单创建时间",
        // ... 其他订单信息
      }
    ],
    "total": 10
  }
}
```

---

## 四、接单限制 API

### 1. 接单接口（需要检查是否有进行中的订单）

**接口地址：** `POST /game/orders/{id}/accept`

**权限要求：** 接单员（order_taker）

**后端处理逻辑：**
1. **检查是否已有进行中的订单：**
   ```sql
   SELECT COUNT(*) FROM orders 
   WHERE order_taker_id = :current_user_id 
   AND status IN ('accepted', 'in_progress')
   ```
   - 如果已有进行中的订单，返回错误：`"您当前已有进行中的订单，无法接取新订单"`

2. **检查订单状态：**
   - 订单状态必须是 `pending`
   - 订单未被其他接单员接取（`order_taker_id IS NULL`）

3. **检查订单是否可见：**
   - 根据接单员等级和时间差，验证订单是否应该对该接单员可见
   - 如果订单创建时间 + 时间差 > 当前时间，返回错误

4. **接单成功：**
   - 更新订单状态为 `accepted`
   - 设置 `order_taker_id` 为当前接单员ID
   - 返回成功

**响应示例（成功）：**
```json
{
  "code": 200,
  "data": {
    "orderId": "订单ID",
    "status": "accepted"
  },
  "message": "接单成功"
}
```

**响应示例（失败 - 已有进行中的订单）：**
```json
{
  "code": 400,
  "message": "您当前已有进行中的订单，无法接取新订单",
  "data": null
}
```

---

### 2. 获取接单员的进行中订单

**接口地址：** `GET /game/orders`

**请求参数：**
```
?role=order_taker&status=accepted,in_progress&page=1&pageSize=1
```

**说明：** 用于前端检查是否已有进行中的订单

---

## 五、用户信息 API（需要包含等级信息）

### 1. 获取用户信息

**接口地址：** `GET /user/info`

**响应示例（接单员）：**
```json
{
  "code": 200,
  "data": {
    "id": "用户ID",
    "username": "用户名",
    "role": "order_taker",
    "level": "gold",              // 新增：接单员等级
    "levelName": "金牌",          // 新增：等级名称
    "starCoins": 1000,
    "incomeBalance": 500.00,
    // ... 其他用户信息
  }
}
```

---

## 六、数据库设计建议

### 1. 用户表添加字段

```sql
ALTER TABLE users ADD COLUMN order_taker_level VARCHAR(20) DEFAULT NULL COMMENT '接单员等级：gold/silver/bronze';
ALTER TABLE users ADD INDEX idx_order_taker_level (order_taker_level);
```

### 2. 等级时间差配置表

```sql
CREATE TABLE order_taker_level_delay_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  level VARCHAR(20) NOT NULL COMMENT '等级：gold/silver/bronze',
  delay_minutes INT NOT NULL DEFAULT 0 COMMENT '延迟时间（分钟）',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_level (level)
) COMMENT='接单员等级时间差配置表';

-- 插入默认配置
INSERT INTO order_taker_level_delay_config (level, delay_minutes) VALUES
('gold', 0),
('silver', 5),
('bronze', 10);
```

---

## 七、核心业务逻辑

### 1. 订单可见性过滤

**逻辑：**
```
订单可见时间 = 订单创建时间 + 当前接单员等级对应的时间差
如果 当前时间 >= 订单可见时间，则订单可见
```

**示例：**
- 订单创建时间：10:00:00
- 银牌接单员时间差：5分钟
- 订单可见时间：10:05:00
- 当前时间：10:03:00 → 订单不可见
- 当前时间：10:06:00 → 订单可见

---

### 2. 接单限制

**限制条件：**
1. 接单员只能同时接取一个订单
2. 检查状态：`status IN ('accepted', 'in_progress')`
3. 如果已有进行中的订单，不允许接取新订单
4. 订单完成后（`status = 'completed'`）才能接取新订单

---

## 八、前端代码说明

### 已实现的页面和功能

1. **接单员管理页面** (`src/pages/admin/order-taker-manage.vue`)
   - 显示接单员等级
   - 设置接单员等级功能

2. **等级时间差配置页面** (`src/pages/admin/order-taker-level-delay-config.vue`)
   - 配置不同等级的时间差

3. **订单列表页面** (`src/pages/game/order-taker-list.vue`)
   - 根据等级和时间差过滤订单
   - 限制接单功能

4. **订单详情页面** (`src/pages/game/order-detail.vue`)
   - 接单前检查是否有进行中的订单

5. **个人中心页面** (`src/pages/user/profile.vue`)
   - 显示接单员等级

---

## 九、前端修改建议

当后端 API 准备好后，需要修改以下文件：

### 1. `src/pages/admin/order-taker-manage.vue`

修改 `loadOrderTakers` 函数，从后端加载等级信息（如果后端已返回）。

### 2. `src/pages/admin/order-taker-level-delay-config.vue`

修改 `onMounted` 和 `handleSave` 函数，使用后端 API：

```javascript
// 从后端加载配置
onMounted(async () => {
  // ... 权限检查 ...
  
  try {
    const res = await userApi.getOrderTakerLevelDelayConfig()
    form.value = {
      gold: res.data.gold || 0,
      silver: res.data.silver || 5,
      bronze: res.data.bronze || 10
    }
    // 同步到本地 store
    uiStore.setOrderTakerLevelDelay(form.value.gold, form.value.silver, form.value.bronze)
  } catch (err) {
    // 降级到本地存储
    uiStore.restoreFromStorage()
    form.value = {
      gold: uiStore.orderTakerLevelDelay.gold || 0,
      silver: uiStore.orderTakerLevelDelay.silver || 5,
      bronze: uiStore.orderTakerLevelDelay.bronze || 10
    }
  }
})

// 保存到后端
const handleSave = async () => {
  // ... 验证 ...
  
  try {
    await userApi.updateOrderTakerLevelDelayConfig({
      gold: parseInt(form.value.gold) || 0,
      silver: parseInt(form.value.silver) || 0,
      bronze: parseInt(form.value.bronze) || 0
    })
    
    // 同步到本地 store
    uiStore.setOrderTakerLevelDelay(gold, silver, bronze)
    
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    // ...
  } catch (err) {
    // ...
  }
}
```

### 3. `src/pages/game/order-taker-list.vue`

如果后端已经过滤了订单，可以简化前端过滤逻辑：

```javascript
const loadOrders = async () => {
  // ...
  try {
    const res = await gameApi.getOrders(params)
    
    if (res.code === 200 && res.data) {
      orderList.value = res.data.list || []
      
      // 如果后端已过滤，直接使用
      // 否则前端再次过滤
      if (activeTab.value === 'pending') {
        filteredOrderList.value = filterOrdersByLevel(orderList.value)
        pendingCount.value = filteredOrderList.value.length
      } else {
        filteredOrderList.value = orderList.value
      }
    }
  }
}
```

### 4. `src/store/user.js`

在 `setUserInfo` 方法中，确保等级信息被正确设置：

```javascript
setUserInfo(userInfo) {
  this.userInfo = userInfo
  this.role = userInfo.role
  this.isInternal = userInfo.isInternal || false
  this.permissions = userInfo.permissions || []
  // 新增：设置接单员等级
  if (userInfo.level) {
    this.orderTakerLevel = userInfo.level
  }
}
```

---

## 十、测试建议

1. **等级设置测试**：
   - 管理员设置接单员等级
   - 验证等级是否正确保存
   - 验证个人中心是否显示等级

2. **时间差配置测试**：
   - 设置不同等级的时间差
   - 创建订单
   - 验证不同等级的接单员看到订单的时间是否符合配置

3. **接单限制测试**：
   - 接单员接取一个订单
   - 尝试接取第二个订单
   - 验证是否提示"已有进行中的订单"
   - 完成第一个订单后，验证是否可以接取新订单

4. **订单可见性测试**：
   - 创建订单
   - 立即查看（金牌应该看到，银牌/铜牌不应该看到）
   - 等待时间差后，验证银牌/铜牌是否能看到订单

---

## 十一、注意事项

1. **时间同步**：确保服务器时间准确，订单创建时间和当前时间的计算基于服务器时间

2. **时区问题**：确保前后端使用相同的时区

3. **订单可见性计算**：
   - 建议在后端计算和过滤，确保安全性
   - 前端过滤可以作为补充验证

4. **接单限制**：
   - 后端必须验证是否有进行中的订单
   - 前端检查可以作为提前提示，但不能作为唯一验证

5. **等级默认值**：
   - 新注册的接单员默认无等级（`level = null`）
   - 无等级的接单员应该看不到任何订单（或由后端决定默认行为）

---

## 十二、实现优先级

1. **高优先级：**
   - ✅ 设置接单员等级接口
   - ✅ 接单限制检查（检查是否有进行中的订单）
   - ✅ 订单列表返回等级信息

2. **中优先级：**
   - 等级时间差配置接口
   - 订单列表根据等级过滤（后端过滤）

3. **低优先级：**
   - 用户信息返回等级信息
   - 定时刷新订单列表

---

## 十三、当前实现状态

- ✅ 前端等级设置页面已完成
- ✅ 前端等级时间差配置页面已完成
- ✅ 前端订单过滤逻辑已完成（基于本地配置）
- ✅ 前端接单限制检查已完成
- ⚠️ 后端 API 接口待实现（当前使用本地存储作为临时方案）

---

如有问题，请参考前端代码实现细节。

