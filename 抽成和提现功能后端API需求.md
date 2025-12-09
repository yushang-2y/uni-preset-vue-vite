# 抽成和提现功能后端 API 需求说明

## 概述

当前已实现前端抽成配置和提现功能，后端需要提供以下 API 接口支持。

---

## 一、商品抽成配置 API

### 1. 创建/更新商品时支持抽成配置

**接口地址：** 
- `POST /products` - 创建商品
- `PUT /products/{id}` - 更新商品

**请求体（新增字段）：**
```json
{
  "name": "商品名称",
  "price": 100,
  "description": "商品描述",
  "image": "图片URL",
  "status": "active",
  "commissionRate": 15  // 新增：平台抽成比例（百分比，可选）
}
```

**说明：**
- `commissionRate`: 可选字段，如果商品设置了抽成比例，则使用商品的抽成比例；否则使用全局抽成配置
- 只有一级管理员可以设置商品的抽成比例

---

## 二、订单价格显示逻辑

### 订单详情接口需要返回的信息

**接口地址：** `GET /game/orders/{id}`

**响应数据（需要包含）：**
```json
{
  "code": 200,
  "data": {
    "id": "订单ID",
    "orderNo": "订单号",
    "amount": 100,              // 订单原价（客户看到的 price）
    "commissionRate": 15,       // 使用的抽成比例（商品的或全局的）
    "orderTakerAmount": 85,     // 接单员看到的金额（amount * (1 - commissionRate / 100)）
    "gameName": "游戏名称",
    "coachName": "教练名称",
    // ... 其他订单信息
  }
}
```

**逻辑说明：**
1. 客户看到的订单金额 = `amount`（原价）
2. 接单员看到的订单金额 = `orderTakerAmount` 或 `amount * (1 - commissionRate / 100)`
3. 抽成比例优先级：商品的 `commissionRate` > 全局抽成配置的 `platformRate`

---

## 三、接单员收入余额 API

### 1. 获取接单员收入余额

**接口地址：** `GET /finance/order-taker/income-balance`

**权限要求：** 接单员（order_taker）

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "balance": 1500.00,        // 收入余额（可提现金额）
    "pendingAmount": 200.00,   // 待结算金额（订单已完成但未到账）
    "totalIncome": 5000.00     // 累计总收入
  },
  "message": "success"
}
```

---

### 2. 订单完成后的收入结算

**触发时机：** 订单状态变更为 `completed`（已完成）时

**后端处理逻辑：**
1. 计算接单员的实际收入：
   ```
   实际收入 = 订单金额 × (1 - 抽成比例 / 100)
   ```
2. 将收入添加到接单员的 `incomeBalance`（收入余额）
3. 记录收入明细（可选，用于对账）

**数据库操作建议：**
```sql
-- 更新接单员收入余额
UPDATE users 
SET income_balance = income_balance + :actual_amount 
WHERE id = :order_taker_id

-- 记录收入明细（可选）
INSERT INTO income_records (
  user_id, 
  order_id, 
  amount, 
  commission_rate, 
  actual_amount, 
  created_at
) VALUES (
  :order_taker_id,
  :order_id,
  :order_amount,
  :commission_rate,
  :actual_amount,
  NOW()
)
```

---

## 四、提现功能 API

### 1. 提交提现申请

**接口地址：** `POST /finance/order-taker/withdraw`

**权限要求：** 接单员（order_taker）

**请求体：**
```json
{
  "amount": 500.00,              // 提现金额
  "method": "wechat",            // 提现方式：wechat 或 alipay
  "account": "微信账号或支付宝账号"
}
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "withdrawId": "提现申请ID",
    "amount": 500.00,
    "status": "pending",         // pending: 待审核, processing: 处理中, completed: 已完成, rejected: 已拒绝
    "createdAt": "2024-01-01T10:00:00Z"
  },
  "message": "提现申请已提交"
}
```

**后端处理逻辑：**
1. 验证提现金额不能超过收入余额
2. 扣除接单员的收入余额：
   ```sql
   UPDATE users 
   SET income_balance = income_balance - :withdraw_amount 
   WHERE id = :user_id AND income_balance >= :withdraw_amount
   ```
3. 创建提现记录，状态为 `pending`（待审核）
4. 通知管理员审核（可选）

---

### 2. 获取提现记录

**接口地址：** `GET /finance/order-taker/withdraw-records`

**权限要求：** 接单员（order_taker）

**请求参数：**
```
?page=1&pageSize=20&status=pending
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": "记录ID",
        "amount": 500.00,
        "method": "wechat",
        "account": "微信号",
        "status": "pending",
        "remark": "审核备注",
        "createdAt": "2024-01-01T10:00:00Z",
        "processedAt": null
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 20
  }
}
```

---

### 3. 审核提现申请（管理员）

**接口地址：** `POST /finance/order-taker/withdraw/{id}/approve`

**权限要求：** 一级管理员或二级管理员

**请求体：**
```json
{
  "status": "completed",         // completed: 通过, rejected: 拒绝
  "remark": "审核备注"            // 可选
}
```

**响应示例：**
```json
{
  "code": 200,
  "data": {
    "id": "提现申请ID",
    "status": "completed",
    "processedAt": "2024-01-01T11:00:00Z"
  },
  "message": "审核成功"
}
```

**后端处理逻辑：**
- 如果审核通过（`status: "completed"`）：
  - 更新提现记录状态
  - 调用支付接口（微信/支付宝）转账到指定账号
  - 记录转账结果
- 如果审核拒绝（`status: "rejected"`）：
  - 更新提现记录状态
  - 将金额退回接单员的收入余额：
    ```sql
    UPDATE users 
    SET income_balance = income_balance + :withdraw_amount 
    WHERE id = :user_id
    ```

---

## 五、数据库设计建议

### 1. 用户表添加字段

```sql
ALTER TABLE users ADD COLUMN income_balance DECIMAL(10, 2) DEFAULT 0.00 COMMENT '接单员收入余额';
```

### 2. 收入记录表（可选，用于对账）

```sql
CREATE TABLE income_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '接单员ID',
  order_id VARCHAR(50) NOT NULL COMMENT '订单ID',
  order_amount DECIMAL(10, 2) NOT NULL COMMENT '订单金额',
  commission_rate DECIMAL(5, 2) NOT NULL COMMENT '抽成比例',
  actual_amount DECIMAL(10, 2) NOT NULL COMMENT '实际收入金额',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_order_id (order_id)
) COMMENT='接单员收入记录表';
```

### 3. 提现记录表

```sql
CREATE TABLE withdraw_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL COMMENT '接单员ID',
  amount DECIMAL(10, 2) NOT NULL COMMENT '提现金额',
  method VARCHAR(20) NOT NULL COMMENT '提现方式：wechat/alipay',
  account VARCHAR(100) NOT NULL COMMENT '收款账号',
  status VARCHAR(20) DEFAULT 'pending' COMMENT '状态：pending/processing/completed/rejected',
  remark VARCHAR(500) COMMENT '审核备注',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  processed_at DATETIME COMMENT '处理时间',
  processor_id INT COMMENT '处理人ID（管理员）',
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) COMMENT='提现记录表';
```

---

## 六、前端代码说明

### 已实现的页面和功能

1. **商品管理页面** (`src/pages/product/manage.vue`)
   - 一级管理员可以设置商品的抽成比例
   - 显示抽成后的接单员价格预览

2. **订单详情页面** (`src/pages/game/order-detail.vue`)
   - 客户看到订单原价
   - 接单员看到抽成后的价格

3. **订单列表页面** (`src/pages/game/order-taker-list.vue`)
   - 接单员看到的订单金额为抽成后价格

4. **个人中心页面** (`src/pages/user/profile.vue`)
   - 显示接单员收入余额
   - 提现入口

5. **提现页面** (`src/pages/finance/withdraw.vue`)
   - 显示收入余额
   - 选择提现金额和方式
   - 提交提现申请

---

## 七、前端修改建议

当前前端代码已实现基本功能，当后端 API 准备好后，需要确保：

1. **订单完成时自动结算收入**：后端在订单状态变更为 `completed` 时，自动将收入添加到接单员的 `incomeBalance`
2. **订单详情返回抽成信息**：确保订单详情接口返回 `commissionRate` 和 `orderTakerAmount`
3. **商品创建/更新时保存抽成比例**：确保商品接口支持 `commissionRate` 字段

---

## 八、测试建议

1. **抽成配置测试**：
   - 一级管理员创建商品时设置抽成比例
   - 验证客户看到的订单价格为原价
   - 验证接单员看到的订单价格为抽成后价格

2. **收入结算测试**：
   - 订单完成后，验证接单员的收入余额是否正确增加
   - 验证收入金额 = 订单金额 × (1 - 抽成比例 / 100)

3. **提现功能测试**：
   - 提交提现申请
   - 验证收入余额是否正确扣除
   - 管理员审核提现
   - 验证提现状态更新

---

## 九、注意事项

1. **抽成比例优先级**：
   - 商品的 `commissionRate` > 全局抽成配置的 `platformRate`
   - 如果商品没有设置抽成比例，使用全局配置

2. **订单完成后的结算**：
   - 必须在订单状态变更为 `completed` 时自动结算
   - 确保结算逻辑的原子性（使用事务）

3. **提现安全性**：
   - 验证提现金额不能超过余额
   - 使用事务确保扣除余额和创建提现记录的一致性
   - 审核拒绝时需要退回金额

4. **数据一致性**：
   - 收入余额的计算应该基于订单记录，确保数据可追溯
   - 建议保留收入明细记录用于对账

---

如有问题，请参考前端代码实现细节。

