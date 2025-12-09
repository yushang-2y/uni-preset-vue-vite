# 电竞服务平台小程序

基于 uni-app + Vue 3 + Vite 开发的电竞服务平台小程序，包含完整的人员体系、交易报账系统和电竞业务场景。

## 功能特性

### 1. 人员体系
- ✅ 多角色支持（管理员/管理层/接单员/客户）
- ✅ RBAC权限控制模型
- ✅ 实名认证流程
- ✅ 内外部人员隔离

### 2. 交易与报账
- ✅ 充值通道（微信/支付宝）
- ✅ 州币虚拟货币系统
- ✅ 购买流程设计
- ✅ 抽成计算逻辑
- ✅ 报账系统（接单员提交/管理层审核）
- ✅ 财务数据统计

### 3. 电竞业务场景
- ✅ 热门游戏展示
- ✅ 电竞教练/服务下单流程
- ✅ 订单管理系统
- ✅ 推荐官拉新奖励逻辑

## 技术栈

- **框架**: uni-app 3.x
- **Vue版本**: Vue 3.4+
- **构建工具**: Vite 5.2+
- **状态管理**: Pinia 2.1+
- **开发语言**: JavaScript

## 快速开始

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

# 支付宝小程序开发
npm run dev:mp-alipay
```

### 构建发布

```bash
# H5构建
npm run build:h5

# 微信小程序构建
npm run build:mp-weixin
```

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
│   ├── permission.js     # 权限工具
│   ├── commission.js     # 抽成计算
│   └── role.js           # 角色工具
├── composables/           # 组合式函数
│   ├── useAuth.js        # 认证相关
│   └── usePayment.js     # 支付相关
├── middleware/            # 中间件
│   └── auth.js           # 认证中间件
└── pages/                 # 页面
    ├── index/            # 首页
    ├── login/            # 登录
    ├── register/         # 注册
    ├── user/             # 用户相关
    ├── finance/          # 财务相关
    └── game/             # 游戏业务
```

## 核心模块说明

### 权限控制

系统采用RBAC（基于角色的访问控制）模型：

- **管理员**: 拥有所有权限
- **管理层**: 可查看财务、审核报账
- **接单员**: 可接单、提交报账
- **客户**: 可下单、充值

权限检查示例：
```javascript
import { hasPermission, isManager } from '@/utils/permission'

// 检查是否有某个权限
if (hasPermission('view_finance')) {
  // 有权限
}

// 检查是否为管理层
if (isManager()) {
  // 是管理层
}
```

### 抽成计算

抽成配置和计算逻辑：
```javascript
import { calculateOrderCommission } from '@/utils/commission'

const commission = calculateOrderCommission(1000) // 订单金额1000元
// 返回: {
//   orderAmount: 1000,
//   orderTakerCommission: 100,  // 接单员抽成10%
//   platformCommission: 150,   // 平台抽成15%
//   totalCommission: 250,      // 总抽成
//   actualAmount: 750           // 实际到账
// }
```

### 实名认证

实名认证流程：
1. 用户填写真实姓名和身份证号
2. 上传身份证正反面照片
3. 提交审核
4. 管理层审核
5. 审核通过后获得认证标识

## 配置说明

### API地址配置

在 `src/api/request.js` 中配置后端API地址：

```javascript
const BASE_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3000/api' 
  : 'https://your-api-domain.com/api'
```

### 支付配置

需要配置微信支付和支付宝支付参数，具体配置根据实际支付服务商文档进行。

## 注意事项

1. **API接口**: 需要对接后端API，当前为前端框架代码
2. **支付功能**: 需要配置支付服务商参数
3. **实名认证**: 需要对接实名认证接口
4. **图片上传**: 需要配置图片上传服务
5. **权限配置**: 根据实际需求调整权限标识

## 详细文档

更多详细架构说明请查看 [ARCHITECTURE.md](./ARCHITECTURE.md)

## 开发规范

- 使用 Vue 3 Composition API
- 状态管理使用 Pinia
- API请求统一封装
- 权限控制统一管理
- 代码风格遵循 ESLint 规范

## License

MIT

