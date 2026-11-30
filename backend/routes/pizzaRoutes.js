const express = require('express');
const {
  getAllPizzas,
  getBuilderOptions,
  getPizzaById,
  createPizza,
  updatePizza,
  deletePizza,
} = require('../controllers/pizzaController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public menu & custom pizza builder endpoints
router.get('/', getAllPizzas);
router.get('/builder-options', getBuilderOptions);
router.get('/:id', getPizzaById);

// Admin pizza management endpoints (Multer + Cloudinary)
router.post('/', protect, authorizeRoles('admin'), uploadSingleImage, createPizza);
router.put('/:id', protect, authorizeRoles('admin'), uploadSingleImage, updatePizza);
router.delete('/:id', protect, authorizeRoles('admin'), deletePizza);

module.exports = router;
