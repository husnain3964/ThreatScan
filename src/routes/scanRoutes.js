const express = require('express');
const router = express.Router();
const { handleScan } = require('../controllers/scanController');

// POST /api/scan
router.post('/scan', handleScan);

module.exports = router;

