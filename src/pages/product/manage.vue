<template>
  <view class="manage-container">
    <view class="header">
      <text class="title">商品管理</text>
      <button class="add-btn" @click="showAddModal">添加商品</button>
    </view>

    <view class="product-list">
      <view 
        v-for="product in products" 
        :key="product.id"
        class="product-item"
      >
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
          <text class="product-desc">{{ product.description || '暂无描述' }}</text>
        </view>
        <view class="product-actions">
          <button 
            v-if="isPrimaryAdmin" 
            class="qrcode-btn" 
            @click="generateQRCode(product)"
          >
            二维码
          </button>
          <button class="edit-btn" @click="editProduct(product)">编辑</button>
          <button class="delete-btn" @click="deleteProduct(product.id)">删除</button>
        </view>
      </view>
    </view>

    <!-- 添加/编辑商品弹窗 -->
    <view v-if="showModal" class="modal-overlay" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ editingProduct ? '编辑商品' : '添加商品' }}</text>
          <text class="close-btn" @click="closeModal">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <label for="product-name" class="label">商品名称</label>
            <input 
              id="product-name"
              name="name"
              v-model="form.name" 
              placeholder="请输入商品名称"
              title="商品名称"
              class="input"
              aria-label="商品名称"
            />
          </view>
          <view class="form-item">
            <label for="product-price" class="label">价格（棠币）</label>
            <input 
              id="product-price"
              name="price"
              v-model="form.price" 
              type="digit"
              placeholder="请输入价格"
              title="商品价格（棠币）"
              class="input"
              aria-label="商品价格"
            />
            <view class="hint">
              <text>客户看到的商品价格</text>
            </view>
          </view>
          <view v-if="isPrimaryAdmin" class="form-item">
            <label for="product-commission" class="label">平台抽成比例（%）</label>
            <input 
              id="product-commission"
              name="commissionRate"
              v-model="form.commissionRate" 
              type="digit"
              placeholder="请输入抽成比例（如：15表示15%）"
              title="平台抽成比例"
              class="input"
              aria-label="平台抽成比例"
            />
            <view class="hint">
              <text>接单员看到的订单价格 = 商品价格 × (1 - 抽成比例 / 100)</text>
              <text v-if="form.price && form.commissionRate" class="preview-text">
                示例：商品价格 {{ form.price }} 棠币，抽成 {{ form.commissionRate }}%，接单员看到的价格：{{ calculateOrderTakerPrice(parseFloat(form.price) || 0, parseFloat(form.commissionRate) || 0).toFixed(2) }} 棠币
              </text>
            </view>
          </view>
          <view class="form-item">
            <label for="product-description" class="label">商品描述</label>
            <textarea 
              id="product-description"
              name="description"
              v-model="form.description" 
              placeholder="请输入商品描述"
              class="textarea"
              maxlength="500"
              aria-label="商品描述"
            />
          </view>
          <view class="form-item">
            <text class="label">商品图片</text>
            <view class="image-upload-section">
              <button class="upload-btn" @click="uploadImage">选择图片</button>
              <view v-if="form.image" class="image-preview-wrapper">
                <image 
                  :src="form.image" 
                  alt="商品预览图"
                  class="preview-image"
                  mode="aspectFill"
                />
                <view class="image-actions">
                  <text class="remove-image-btn" @click="removeImage">删除</text>
                  <text class="change-image-btn" @click="uploadImage">更换</text>
                </view>
              </view>
              <view v-else class="image-placeholder">
                <text class="placeholder-text">点击"选择图片"上传商品图片</text>
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="confirm-btn" @click="saveProduct">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProductStore } from '@/store/product'
import { useUserStore } from '@/store/user'
import { isPrimaryAdmin as checkPrimaryAdmin } from '@/utils/permission'
import * as productApi from '@/api/product'

const productStore = useProductStore()
const userStore = useUserStore()
const products = ref([])
const showModal = ref(false)
const editingProduct = ref(null)
const isPrimaryAdmin = computed(() => checkPrimaryAdmin())
const form = ref({
  name: '',
  price: '',
  description: '',
  image: '',
  commissionRate: '' // 平台抽成比例（百分比，仅一级管理员可见）
})

onMounted(async () => {
  await loadProducts()
})

const loadProducts = async () => {
  try {
    const res = await productApi.getProducts()
    products.value = res.data.list || []
    productStore.setProducts(products.value)
  } catch (err) {
    console.error('加载商品失败:', err)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

const showAddModal = () => {
  editingProduct.value = null
  form.value = {
    name: '',
    price: '',
    description: '',
    image: '',
    commissionRate: ''
  }
  showModal.value = true
}

const editProduct = (product) => {
  editingProduct.value = product
  form.value = {
    name: product.name,
    price: product.price.toString(),
    description: product.description || '',
    image: product.image || '',
    commissionRate: product.commissionRate ? product.commissionRate.toString() : ''
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingProduct.value = null
}

const removeImage = () => {
  form.value.image = ''
}

const uploadImage = async () => {
  try {
    uni.chooseImage({
      count: 1,
      success: async (res) => {
        const tempFilePath = res.tempFilePaths[0]
        
        // 显示上传进度
        uni.showLoading({
          title: '上传中...',
          mask: true
        })
        
        try {
          // 上传图片到服务器
          const uploadRes = await productApi.uploadProductImage(tempFilePath)
          form.value.image = uploadRes.data.url || uploadRes.data.imageUrl
          
          uni.hideLoading()
          uni.showToast({
            title: '上传成功',
            icon: 'success'
          })
        } catch (err) {
          uni.hideLoading()
          // 如果上传失败，使用本地路径作为临时方案
          form.value.image = tempFilePath
          uni.showToast({
            title: '上传失败，使用本地图片',
            icon: 'none',
            duration: 2000
          })
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '选择图片失败',
          icon: 'none'
        })
      }
    })
  } catch (err) {
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

// 计算接单员看到的价格
const calculateOrderTakerPrice = (price, commissionRate) => {
  if (!price || !commissionRate) return price
  return price * (1 - commissionRate / 100)
}

const saveProduct = async () => {
  if (!form.value.name || !form.value.price) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  // 验证抽成比例（如果填写了）
  if (form.value.commissionRate) {
    const rate = parseFloat(form.value.commissionRate)
    if (isNaN(rate) || rate < 0 || rate > 100) {
      uni.showToast({
        title: '抽成比例必须在0-100之间',
        icon: 'none'
      })
      return
    }
  }

  try {
    const data = {
      name: form.value.name,
      price: parseFloat(form.value.price),
      description: form.value.description,
      image: form.value.image,
      status: 'active'
    }
    
    // 如果是一级管理员且填写了抽成比例，添加到数据中
    if (isPrimaryAdmin.value && form.value.commissionRate) {
      data.commissionRate = parseFloat(form.value.commissionRate)
    }

    if (editingProduct.value) {
      // 更新商品
      await productApi.updateProduct(editingProduct.value.id, data)
      uni.showToast({
        title: '更新成功',
        icon: 'success'
      })
    } else {
      // 创建商品
      await productApi.createProduct(data)
      uni.showToast({
        title: '添加成功',
        icon: 'success'
      })
    }
    
    closeModal()
    await loadProducts()
  } catch (err) {
    uni.showToast({
      title: err.message || '操作失败',
      icon: 'none'
    })
  }
}

const deleteProduct = async (productId) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个商品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await productApi.deleteProduct(productId)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          await loadProducts()
        } catch (err) {
          uni.showToast({
            title: err.message || '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

// 生成二维码（仅一级管理员）
const generateQRCode = (product) => {
  productStore.setCurrentProduct(product)
  uni.navigateTo({
    url: `/pages/product/qrcode?id=${product.id}`
  })
}
</script>

<style scoped>
.manage-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 30rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.add-btn {
  padding: 15rpx 30rpx;
  background: #667eea;
  color: #fff;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.product-item {
  background: #fff;
  border-radius: 15rpx;
  padding: 20rpx;
  display: flex;
  gap: 20rpx;
}

.product-image,
.product-image-placeholder {
  width: 150rpx;
  height: 150rpx;
  border-radius: 10rpx;
  background: #e0e0e0;
  flex-shrink: 0;
}

.product-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #999;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.product-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.product-price {
  font-size: 28rpx;
  color: #667eea;
  font-weight: bold;
}

.product-desc {
  font-size: 24rpx;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-actions {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  justify-content: center;
}

.qrcode-btn,
.edit-btn,
.delete-btn {
  padding: 10rpx 20rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.qrcode-btn {
  background: #52c41a;
  color: #fff;
}

.edit-btn {
  background: #667eea;
  color: #fff;
}

.delete-btn {
  background: #ff6b6b;
  color: #fff;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.close-btn {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.label {
  font-size: 28rpx;
  color: #333;
}

.input,
.textarea {
  padding: 20rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.textarea {
  min-height: 200rpx;
}

.image-upload-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.upload-btn {
  padding: 15rpx 30rpx;
  background: #667eea;
  color: #fff;
  border: none;
  border-radius: 10rpx;
  font-size: 28rpx;
  width: fit-content;
}

.image-preview-wrapper {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 10rpx;
  overflow: hidden;
  border: 2rpx solid #e0e0e0;
}

.preview-image {
  width: 100%;
  height: 100%;
  border-radius: 10rpx;
}

.image-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: space-around;
  padding: 10rpx;
}

.remove-image-btn,
.change-image-btn {
  color: #fff;
  font-size: 24rpx;
  padding: 5rpx 15rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5rpx;
}

.remove-image-btn {
  background: rgba(255, 107, 107, 0.8);
}

.image-placeholder {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed #e0e0e0;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}

.placeholder-text {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  padding: 20rpx;
}

.modal-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 40rpx;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.cancel-btn {
  background: #f5f5f5;
  color: #333;
}

.confirm-btn {
  background: #667eea;
  color: #fff;
}

.hint {
  font-size: 22rpx;
  color: #999;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  gap: 5rpx;
  margin-top: 10rpx;
}

.preview-text {
  font-size: 24rpx;
  color: #667eea;
  font-weight: bold;
  margin-top: 10rpx;
}
</style>

