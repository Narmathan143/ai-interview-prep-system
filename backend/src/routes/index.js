const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const jobRoleRoutes = require('./jobRole.routes');
const interviewRoutes = require('./interview.routes');
const reportRoutes = require('./report.routes');
const voiceRoutes = require('./voice.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/job-roles', jobRoleRoutes);
router.use('/interviews', interviewRoutes);
router.use('/reports', reportRoutes);
router.use('/voice', voiceRoutes);

module.exports = router;
