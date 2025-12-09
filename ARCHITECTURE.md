# 小程序架构设计文档

## 项目概述

这是一个基于 uni-app + Vue 3 + Vite 的电竞服务平台小程序，包含完整的人员体系、交易报账系统和电竞业务场景。

## 核心功能模块

### 1. 人员体系模块

#### 1.1 角色定义
- **管理员 (admin)**: 系统最高权限，可管理所有功能
- **管理层 (manager)**: 可查看财务数据、审核报账、管理抽成配置
- **接单员 (order_taker)**: 可接单、提交报账申请
- **客户 (customer)**: 可下单、充值、查看订单

#### 1.2 权限控制 (RBAC)
- 基于角色的访问控制模型
- 权限标识定义在 `src/utils/constants.js`
- 权限检查工具在 `src/utils/permission.js`
- 权限中间件在 `src/middleware/auth.js`

#### 1.3 实名认证
- 实名认证流程：提交姓名、身份证号、身份证正反面照片
- 认证状态：未认证、审核中、已认证、已拒绝
- 认证接口集成在 `src/api/user.js`
- 认证页面：`src/pages/user/real-name-auth.vue`

#### 1.4 内外部人员隔离
- 通过 `isInternal` 标识区分内外部人员
- 内部人员：管理员、管理层、接单员
- 外部人员：客户
- 权限检查时验证 `isInternal` 标识

### 2. 交易与报账模块

#### 2.1 充值通道
- 支持微信支付、支付宝支付
- 州币充值系统
- 充值记录管理
- 相关文件：
  - `src/pages/finance/recharge.vue` - 充值页面
  - `src/composables/usePayment.js` - 支付组合函数
  - `src/api/finance.js` - 财务API

#### 2.2 购买流程
- 客户选择游戏和教练
- 选择服务时长
- 选择支付方式（州币/微信/支付宝）
- 创建订单并支付
- 相关页面：
  - `src/pages/game/order-create.vue` - 创建订单
  - `src/pages/game/order-detail.vue` - 订单详情

#### 2.3 抽成计算逻辑
- 抽成配置：
  - 接单员抽成比例（默认10%）
  - 平台抽成比例（默认15%）
  - 推荐官拉新奖励比例（默认5%）
- 计算工具：`src/utils/commission.js`
- 计算公式：
  ```
  接单员抽成 = 订单金额 × 接单员抽成比例
  平台抽成 = 订单金额 × 平台抽成比例
  总抽成 = 接单员抽成 + 平台抽成
  实际到账 = 订单金额 - 总抽成
  ```

#### 2.4 报账系统
- 接单员可提交报账申请
- 管理层可审核报账
- 报账状态：待审核、已通过、已拒绝
- 相关文件：
  - `src/pages/finance/reimbursement.vue` - 报账页面
  - `src/store/finance.js` - 财务状态管理

#### 2.5 财务统计
- 总充值金额
- 总购买金额
- 总抽成金额
- 总报账金额
- 管理层可查看统计数据

### 3. 电竞业务场景模块

#### 3.1 热门游戏展示
- 游戏列表展示
- 游戏详情查看
- 相关文件：
  - `src/pages/game/game-list.vue` - 游戏列表
  - `src/store/game.js` - 游戏状态管理

#### 3.2 电竞教练/服务下单流程
1. 选择游戏
2. 查看教练列表
3. 选择教练
4. 填写服务时长和备注
5. 选择支付方式
6. 创建订单并支付
7. 接单员接单
8. 服务进行中
9. 客户确认完成

#### 3.3 州币体系
- 虚拟货币系统
- 可用于支付订单
- 通过充值获得
- 余额显示在用户信息中

#### 3.4 推荐官拉新奖励逻辑
- 推荐关系管理
- 推荐奖励计算
- 奖励发放机制
- 相关API：`src/api/game.js`

## 项目结构

```
src/
├── api/                    # API接口层
│   ├── request.js         # 请求封装
│   ├── user.js            # 用户相关API
│   ├── finance.js         # 财务相关API
│   └── game.js            # 游戏业务API
├── store/                  # 状态管理 (Pinia)
│   ├── index.js           # Pinia实例
│   ├── user.js            # 用户状态
│   ├── finance.js         # 财务状态
│   └── game.js            # 游戏状态
├── utils/                  # 工具函数
│   ├── constants.js       # 常量定义
│   ├── permission.js      # 权限工具
│   ├── commission.js      # 抽成计算
│   └── role.js            # 角色工具
├── composables/            # 组合式函数
│   ├── useAuth.js         # 认证相关
│   └── usePayment.js      # 支付相关
├── middleware/             # 中间件
│   └── auth.js            # 认证中间件
├── pages/                  # 页面
│   ├── index/             # 首页
│   ├── login/             # 登录
│   ├── register/          # 注册
│   ├── user/              # 用户相关
│   │   └── real-name-auth.vue  # 实名认证
│   ├── finance/            # 财务相关
│   │   ├── recharge.vue   # 充值
│   │   └── reimbursement.vue  # 报账
│   └── game/              # 游戏业务
│       ├── game-list.vue  # 游戏列表
│       ├── coach-list.vue # 教练列表
│       ├── order-create.vue  # 创建订单
│       └── order-detail.vue  # 订单详情
├── App.vue                 # 根组件
├── main.js                 # 入口文件
└── pages.json              # 页面配置
```

## 技术栈

- **框架**: uni-app 3.x
- **Vue版本**: Vue 3.4+
- **构建工具**: Vite 5.2+
- **状态管理**: Pinia 2.1+
- **开发语言**: JavaScript

## 核心设计模式

### 1. 状态管理 (Pinia)
- 用户状态：`useUserStore`
- 财务状态：`useFinanceStore`
- 游戏状态：`useGameStore`

### 2. 组合式函数 (Composables)
- `useAuth`: 处理登录、注册、实名认证
- `usePayment`: 处理充值、支付

### 3. 权限控制
- 基于RBAC模型
- 中间件拦截
- 工具函数检查

### 4. API封装
- 统一请求拦截（添加token）
- 统一响应拦截（错误处理）
- 业务API分类管理

## 使用说明

### 安装依赖
```bash
npm install
```

### 开发运行
```bash
# H5开发
npm run dev:h5

# 微信小程序开发
npm run dev:mp-weixin

# 其他平台...
```

### 构建发布
```bash
# H5构建
npm run build:h5

# 微信小程序构建
npm run build:mp-weixin
```

## 注意事项

1. **API地址配置**: 在 `src/api/request.js` 中配置 `BASE_URL`
2. **支付配置**: 需要配置微信支付和支付宝支付参数
3. **实名认证**: 需要对接实名认证接口
4. **图片上传**: 需要配置图片上传服务
5. **权限配置**: 根据实际需求调整权限标识和角色定义

## 扩展功能建议

1. 消息通知系统
2. 评价系统
3. 客服系统
4. 数据报表导出
5. 推荐官管理后台
6. 优惠券系统
7. 会员等级系统

