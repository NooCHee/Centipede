const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  analyzeTransactionHandler,
  analyzeLoginHandler,
  getAlerts,
  explainTransaction,
} = require('../controllers/fraudController');

const router = express.Router();

router.use(authMiddleware);

router.post('/analyze/transaction', analyzeTransactionHandler);
router.post('/analyze/login', analyzeLoginHandler);
router.get('/alerts', getAlerts);
router.get('/explain/transaction/:id', explainTransaction);

module.exports = router;
