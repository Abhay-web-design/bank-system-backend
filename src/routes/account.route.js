const express = require('express');
const {authMiddleware}  = require('../Middleware/auth.middleware');
const AccountController = require('../controllers/account.controller');

const router = express.Router()


router.post("/",authMiddleware,AccountController.createAccountController)
router.get("/",authMiddleware,AccountController.getUserAccountsController)

router.get("/balance/:accountId",authMiddleware, AccountController.getAccountBalanceController)











module.exports = router