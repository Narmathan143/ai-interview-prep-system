const express = require('express');
const jobRoleController = require('../controllers/jobRole.controller');

const router = express.Router();

router.get('/', jobRoleController.listJobRoles);
router.get('/:slug', jobRoleController.getJobRole);

module.exports = router;
