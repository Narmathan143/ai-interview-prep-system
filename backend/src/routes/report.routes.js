const express = require('express');
const reportController = require('../controllers/report.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validate.middleware');
const {
  interviewIdParamValidation,
  reportIdParamValidation,
  historyQueryValidation,
} = require('../validators/interview.validator');

const router = express.Router();

router.use(requireAuth);

router.get('/', historyQueryValidation, validateRequest, reportController.listReports);
router.get(
  '/interview/:interviewId',
  interviewIdParamValidation,
  validateRequest,
  reportController.getReportByInterviewId
);
router.get('/:reportId', reportIdParamValidation, validateRequest, reportController.getReportById);

module.exports = router;
