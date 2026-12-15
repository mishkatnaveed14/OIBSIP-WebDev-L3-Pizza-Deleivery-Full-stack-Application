const express = require('express');
const { listActiveDeals } = require('../controllers/dealController');

const router = express.Router();

router.get('/active', listActiveDeals);

module.exports = router;
