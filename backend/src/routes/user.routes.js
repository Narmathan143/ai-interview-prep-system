const express = require('express');
const userController = require('../controllers/user.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { updateProfileValidation } = require('../validators/user.validator');
const { validateRequest } = require('../middleware/validate.middleware');

const router = express.Router();

router.get('/profile', requireAuth, userController.getProfile);
router.put('/profile', requireAuth, updateProfileValidation, validateRequest, userController.updateProfile);

module.exports = router;
