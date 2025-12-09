import { defineStore } from 'pinia'

/**
 * 商品状态管理
 */
export const useProductStore = defineStore('product', {
  state: () => ({
    // 商品列表
    products: [],
    
    // 当前选中的商品
    currentProduct: null
  }),

  getters: {
    // 获取在售商品
    availableProducts: (state) => {
      return state.products.filter(product => product.status === 'active')
    }
  },

  actions: {
    // 设置商品列表
    setProducts(products) {
      this.products = products
    },
    
    // 设置当前商品
    setCurrentProduct(product) {
      this.currentProduct = product
    },
    
    // 添加商品
    addProduct(product) {
      this.products.unshift(product)
    },
    
    // 更新商品
    updateProduct(productId, productData) {
      const index = this.products.findIndex(p => p.id === productId)
      if (index !== -1) {
        this.products[index] = { ...this.products[index], ...productData }
      }
    },
    
    // 删除商品
    removeProduct(productId) {
      this.products = this.products.filter(p => p.id !== productId)
    }
  }
})

