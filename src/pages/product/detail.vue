<template>
  <view class="detail-container">
    <view v-if="product" class="product-detail">
      <image 
        v-if="product.image"
        :src="product.image" 
        :alt="product.name || '商品图片'"
        class="product-image"
        mode="aspectFill"
      />
      <view v-else class="product-image-placeholder">
        <text>暂无图片</text>
      </view>
      
      <view class="product-info">
        <text class="product-name">{{ product.name }}</text>
        <text class="product-price">棠币 {{ product.price }}</text>
      </view>

      <view class="product-description">
        <text class="desc-title">商品描述</text>
        <text class="desc-content">{{ product.description || '暂无描述' }}</text>
      </view>

      <view class="purchase-section">
        <button 
          class="purchase-btn" 
          @click="handlePurchase"
          :disabled="!userStore.token"
        >
          立即购买
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useProductStore } from '@/store/product'
import * as productApi from '@/api/product'

const userStore = useUserStore()
const productStore = useProductStore()
const productId = ref('')
const product = ref(null)

onLoad((options) => {
  productId.value = options.id || ''
})

onMounted(async () => {
  await loadProductDetail()
})

const loadProductDetail = async () => {
  if (!productId.value) {
    // 如果没有ID，尝试从store获取当前商品
    product.value = productStore.currentProduct
    return
  }

  try {
    const res = await productApi.getProductDetail(productId.value)
    product.value = res.data
    productStore.setCurrentProduct(product.value)
  } catch (err) {
    console.error('加载商品详情失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

const handlePurchase = async () => {
  if (!userStore.token) {
    uni.showToast({
      title: '请先登录',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateTo({
        url: '/pages/user/profile'
      })
    }, 1500)
    return
  }

  // 检查余额
  if (userStore.starCoins < product.value.price) {
    uni.showModal({
      title: '余额不足',
      content: `您的棠币余额不足，需要 ${product.value.price} 棠币，当前余额 ${userStore.starCoins} 棠币。是否前往充值？`,
      success: (res) => {
        if (res.confirm) {
          uni.navigateTo({
            url: '/pages/finance/recharge'
          })
        }
      }
    })
    return
  }

  uni.showModal({
    title: '确认购买',
    content: `确定要购买 ${product.value.name} 吗？将消耗 ${product.value.price} 棠币。`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await productApi.purchaseProduct(product.value.id, 1)
          uni.showToast({
            title: '购买成功',
            icon: 'success'
          })
          
          // 更新用户余额
          userStore.updateStarCoins(-product.value.price)
          
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } catch (err) {
          uni.showToast({
            title: err.message || '购买失败',
            icon: 'none'
          })
        }
      }
    }
  })
}
</script>

<style scoped>
.detail-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.product-detail {
  background: #fff;
  padding-bottom: 150rpx;
}

.product-image,
.product-image-placeholder {
  width: 100%;
  height: 500rpx;
  background: #e0e0e0;
}

.product-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #999;
}

.product-info {
  padding: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.product-name {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.product-price {
  display: block;
  font-size: 40rpx;
  color: #667eea;
  font-weight: bold;
}

.product-description {
  padding: 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
}

.desc-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.desc-content {
  display: block;
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.purchase-section {
  padding: 30rpx;
  padding-bottom: calc(30rpx + env(safe-area-inset-bottom));
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 2rpx solid #f5f5f5;
  z-index: 100;
}

.purchase-btn {
  width: 100%;
  padding: 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 15rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
}

.purchase-btn[disabled] {
  background: #ccc;
  color: #999;
}
</style>

