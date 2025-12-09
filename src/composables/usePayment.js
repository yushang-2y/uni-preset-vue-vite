import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import { useFinanceStore } from '@/store/finance'
import * as financeApi from '@/api/finance'
import { PAYMENT_METHODS } from '@/utils/constants'

/**
 * 支付相关组合式函数
 */
export function usePayment() {
  const userStore = useUserStore()
  const financeStore = useFinanceStore()
  const loading = ref(false)
  const error = ref(null)

  /**
   * 充值
   */
  const recharge = async (amount, paymentMethod = PAYMENT_METHODS.WECHAT) => {
    loading.value = true
    error.value = null
    
    try {
      const res = await financeApi.createRechargeOrder({
        amount,
        paymentMethod
      })
      
      // 调用支付
      await pay(res.data.orderNo, paymentMethod)
      
      // 更新棠币余额（充值比例1:1，1元人民币=1棠币）
      userStore.updateStarCoins(amount)
      
      // 添加充值记录
      financeStore.addRechargeRecord({
        id: res.data.id,
        amount,
        paymentMethod,
        status: 'paid',
        createdAt: new Date().toISOString()
      })
      
      return res
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 支付
   */
  const pay = (orderNo, paymentMethod) => {
    return new Promise((resolve, reject) => {
      if (paymentMethod === PAYMENT_METHODS.WECHAT) {
        // 微信支付
        uni.requestPayment({
          provider: 'wxpay',
          orderInfo: {
            orderNo
          },
          success: resolve,
          fail: reject
        })
      } else if (paymentMethod === PAYMENT_METHODS.ALIPAY) {
        // 支付宝支付
        uni.requestPayment({
          provider: 'alipay',
          orderInfo: {
            orderNo
          },
          success: resolve,
          fail: reject
        })
      } else {
        reject(new Error('不支持的支付方式'))
      }
    })
  }

  /**
   * 使用棠币支付
   */
  const payWithStarCoins = async (amount) => {
    if (userStore.starCoins < amount) {
      throw new Error('棠币余额不足')
    }
    
    loading.value = true
    error.value = null
    
    try {
      // 扣除棠币
      userStore.updateStarCoins(-amount)
      
      return { success: true }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 购买服务
   */
  const purchase = async (orderData, paymentMethod) => {
    loading.value = true
    error.value = null
    
    try {
      // 创建购买订单
      const res = await financeApi.createPurchaseOrder({
        ...orderData,
        paymentMethod
      })
      
      // 支付
      if (paymentMethod === PAYMENT_METHODS.STAR_COINS) {
        await payWithStarCoins(orderData.amount)
      } else {
        await pay(res.data.orderNo, paymentMethod)
      }
      
      // 添加购买记录
      financeStore.addPurchaseRecord({
        id: res.data.id,
        ...orderData,
        paymentMethod,
        status: 'paid',
        createdAt: new Date().toISOString()
      })
      
      return res
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    recharge,
    pay,
    payWithStarCoins,
    purchase
  }
}

