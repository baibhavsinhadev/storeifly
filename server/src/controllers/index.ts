// Categories Controllers
import getCategories from "./categories/getCategories.controller.js";
import createCategory from "./categories/createCategory.controller.js";
import deleteCategory from "./categories/deleteCategory.controller.js";

// Upload Controllers
import uploadSingle from "./upload/uploadSingle.controller.js";
import uploadMultiple from "./upload/uploadMultiple.controller.js";
import aiTransform from "./upload/aiTransform.controller.js";
import aiOnModel from "./upload/aiOnModel.controller.js";

// Store Controllers
import createStore from "./store/createStore.controller.js";
import getMyStore from "./store/getMyStore.controller.js";
import onboardMerchant from "./store/onboardMerchant.controller.js";
import updateMyStore from "./store/updateMyStore.controller.js";
import getAllStores from "./store/getAllStores.controller.js";
import getAllMerchants from "./store/getAllMerchants.controller.js";
import toggleStoreStatus from "./store/toggleStoreStatus.controller.js";

// Product Controllers
import createProduct from "./products/createProduct.controller.js";
import updateProduct from "./products/updateProduct.controller.js";
import deleteProduct from "./products/deleteProduct.controller.js";

// Order Controllers
import createOrder from "./order/createOrder.controller.js";
import getMerchantOrders from "./order/getMerchantOrders.controller.js";
import updateOrderStatus from "./order/updateOrderStatus.controller.js";
import getCustomerOrders from "./order/getCustomerOrders.controller.js";
import getOrderReciept from "./order/getOrderReceipt.controller.js";

// Analytics Controllers
import getMerchantAnalytics from "./analytics/getMerchantAnalytics.controller.js";
import getPlatformAnalytics from "./analytics/getPlatformAnalytics.controller.js";

export const categoriesControllers = {
  getCategories,
  createCategory,
  deleteCategory,
};

export const uploadControllers = {
  uploadSingle,
  uploadMultiple,
  aiTransform,
  aiOnModel,
};

export const storeControllers = {
  createStore,
  getMyStore,
  onboardMerchant,
  updateMyStore,
  getAllStores,
  getAllMerchants,
  toggleStoreStatus,
};

export const productControllers = {
  createProduct,
  updateProduct,
  deleteProduct,
};

export const orderControllers = {
  createOrder,
  getMerchantOrders,
  updateOrderStatus,
  getCustomerOrders,
  getOrderReciept,
};

export const analyticsControllers = {
  getMerchantAnalytics,
  getPlatformAnalytics,
};
