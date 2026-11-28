// Categories Controllers
import getCategories from "./categories/getCategories.controller.js";
import createCategory from "./categories/createCategory.controller.js";
import deleteCategory from "./categories/deleteCategory.controller.js";

// Upload Controllers
import uploadSingle from "./upload/uploadSingle.controller.js";
import uploadMultiple from "./upload/uploadMultiple.controller.js";
import aiTransform from "./upload/aiTransform.controller.js";
import aiOnModel from "./upload/aiOnModel.controller.js";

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
