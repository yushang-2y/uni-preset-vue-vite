<template>
  <view class="index-container">
    <!-- 顶部业务切换 -->
    <view class="module-tabs">
      <view 
        class="module-tab" 
        :class="{ active: activeModule === 'darkzone' }"
        @click="switchModule('darkzone')"
      >
        暗区突围
      </view>
      <view 
        class="module-tab" 
        :class="{ active: activeModule === 'delta' }"
        @click="switchModule('delta')"
      >
        三角洲
      </view>
    </view>

    <!-- 一号板块：暗区突围（只展示商品） -->
    <view 
      v-if="uiStore.darkzoneVisible && activeModule === 'darkzone'" 
      class="module-section"
    >
      <view class="module-header">
        <text class="module-title">暗区突围 · 商品展示</text>
        <text 
          v-if="isManager" 
          class="manage-btn"
          @click="goToProductManage"
        >
          管理
        </text>
      </view>
      <view class="products-section">
        <view class="products-grid">
          <view 
            v-for="product in products" 
            :key="product.id"
            class="product-item"
            @click="goToProductDetail(product)"
          >
            <image 
              v-if="product.image"
              :src="product.image" 
              :alt="product.name || '商品图片'"
              class="product-image"
              mode="aspectFill"
            />
            <view v-else class="product-image-placeholder">
              <text class="placeholder-text">暂无图片</text>
            </view>
            <view class="product-info">
              <text class="product-name">{{ product.name }}</text>
              <text class="product-price">棠币 {{ product.price }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 二号板块：三角洲（继承原首页三个部分） -->
    <view 
      v-if="uiStore.deltaVisible && activeModule === 'delta'" 
      class="module-section"
    >
      <view class="module-header">
        <text class="module-title">三角洲</text>
        <text 
          v-if="isManager" 
          class="manage-btn"
          @click="goToProductManage"
        >
          管理
        </text>
      </view>

      <!-- 上部：商品展示 -->
      <view class="products-section">
        <view class="section-header">
          <text class="section-title">商品展示</text>
        </view>
        <view class="products-grid">
          <view 
            v-for="product in products" 
            :key="product.id"
            class="product-item"
            @click="goToProductDetail(product)"
          >
            <image 
              v-if="product.image"
              :src="product.image" 
              :alt="product.name || '商品图片'"
              class="product-image"
              mode="aspectFill"
            />
            <view v-else class="product-image-placeholder">
              <text class="placeholder-text">暂无图片</text>
            </view>
            <view class="product-info">
              <text class="product-name">{{ product.name }}</text>
              <text class="product-price">棠币 {{ product.price }}</text>
            </view>
          </view>
        </view>
      </view>

    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useProductStore } from '@/store/product'
import { useUiStore } from '@/store/ui'
import { isManager as checkManager } from '@/utils/permission'
import * as productApi from '@/api/product'
import * as financeApi from '@/api/finance'

const userStore = useUserStore()
const productStore = useProductStore()
const uiStore = useUiStore()

const isManager = computed(() => checkManager())
const products = ref([])
const customerRanking = ref([])
const orderTakerRanking = ref([])
const activeModule = ref('darkzone') // 'darkzone' | 'delta'

onMounted(async () => {
  uiStore.restoreFromStorage()
  
  // 初始化时，如果默认板块不可见，自动切换到可见的板块
  if (activeModule.value === 'darkzone' && !uiStore.darkzoneVisible) {
    if (uiStore.deltaVisible) {
      activeModule.value = 'delta'
    }
  } else if (activeModule.value === 'delta' && !uiStore.deltaVisible) {
    if (uiStore.darkzoneVisible) {
      activeModule.value = 'darkzone'
    }
  }
  
  await loadProducts()
  await loadCustomerRanking()
  await loadOrderTakerRanking()
})

// 加载商品列表
const loadProducts = async () => {
  try {
    const res = await productApi.getProducts({ status: 'active' })
    products.value = res.data.list || []
    productStore.setProducts(products.value)
  } catch (err) {
    console.error('加载商品失败:', err)
    // 使用模拟数据
    products.value = [
      {
        id: 1,
        name: '陪练',
        price: 100,
        image: '',
        description: '专业陪练服务，快速上分'
      },
      {
        id: 2,
        name: '上分',
        price: 150,
        image: '',
        description: '一对一指导，稳定上分'
      },
      {
        id: 3,
        name: '训练',
        price: 80,
        image: '',
        description: '战术训练，提升技巧'
      }
    ]
  }
}

// 加载客户消费排名
const loadCustomerRanking = async () => {
  try {
    const res = await financeApi.getCustomerConsumptionRanking()
    customerRanking.value = res.data.list || []
  } catch (err) {
    console.error('加载客户排名失败:', err)
    // 使用模拟数据
    customerRanking.value = []
  }
}

// 加载接单员收入排名
const loadOrderTakerRanking = async () => {
  try {
    const res = await financeApi.getOrderTakerIncomeRanking()
    orderTakerRanking.value = (res.data.list || []).slice(0, 10)
  } catch (err) {
    console.error('加载接单员排名失败:', err)
    // 使用模拟数据
    orderTakerRanking.value = []
  }
}

// 切换首页业务板块
const switchModule = (module) => {
  // 如果切换到三角洲板块但板块已关闭，显示提示
  if (module === 'delta' && !uiStore.deltaVisible) {
    uni.showModal({
      title: '提示',
      content: '敬请期待',
      showCancel: false,
      confirmText: '知道了'
    })
    return
  }
  
  // 如果切换到暗区突围板块但板块已关闭，显示提示
  if (module === 'darkzone' && !uiStore.darkzoneVisible) {
    uni.showModal({
      title: '提示',
      content: '敬请期待',
      showCancel: false,
      confirmText: '知道了'
    })
    return
  }
  
  activeModule.value = module
}

// 跳转到商品详情
const goToProductDetail = (product) => {
  productStore.setCurrentProduct(product)
  uni.navigateTo({
    url: `/pages/product/detail?id=${product.id}`
  })
}

// 跳转到商品管理
const goToProductManage = () => {
  uni.navigateTo({
    url: '/pages/product/manage'
  })
}
</script>

<style scoped>
.index-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.module-tabs {
  display: flex;
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 30rpx;
  overflow: hidden;
}

.module-tab {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 30rpx;
  color: #666;
  background: #f5f5f5;
}

.module-tab.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.module-section {
  margin-bottom: 30rpx;
}

.module-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.module-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
}

.products-section,
.ranking-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.manage-btn {
  font-size: 28rpx;
  color: #667eea;
  padding: 10rpx 20rpx;
  border: 2rpx solid #667eea;
  border-radius: 10rpx;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.product-item {
  background: #f5f5f5;
  border-radius: 15rpx;
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 300rpx;
  background: #e0e0e0;
}

.product-image-placeholder {
  width: 100%;
  height: 300rpx;
  background: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-text {
  font-size: 24rpx;
  color: #999;
}

.product-info {
  padding: 20rpx;
}

.product-name {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.product-price {
  display: block;
  font-size: 32rpx;
  color: #667eea;
  font-weight: bold;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #f5f5f5;
  border-radius: 15rpx;
}

.ranking-item.top-one {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
}

.rank-number {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.crown {
  font-size: 40rpx;
}

.rank {
  font-size: 32rpx;
  font-weight: bold;
  color: #667eea;
}

.ranking-item.top-one .rank {
  color: #fff;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.ranking-item.top-one .username {
  color: #fff;
}

.title-badge {
  display: inline-block;
  margin-left: 10rpx;
  padding: 4rpx 12rpx;
  background: #ff6b6b;
  color: #fff;
  font-size: 20rpx;
  border-radius: 8rpx;
}

.amount {
  font-size: 24rpx;
  color: #666;
}

.ranking-item.top-one .amount {
  color: rgba(255, 255, 255, 0.9);
}

.empty-state {
  text-align: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>
