const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createTransaction,
  getTransactionHistory,
} = require('../controllers/transactionController');

const router = express.Router();

router.use(authMiddleware);

router.post('/', createTransaction);
router.get('/', getTransactionHistory);

module.exports = router;
