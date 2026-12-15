const express = require('express');
const {
  getAdminCustomers,
  listDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));
router.get('/customers', getAdminCustomers);
router.get('/deals', listDeals);
router.post('/deals', createDeal);
router.patch('/deals/:id', updateDeal);
router.delete('/deals/:id', deleteDeal);

module.exports = router;
