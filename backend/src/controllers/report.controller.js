const interviewService = require('../services/interview.service');

const listReports = async (req, res, next) => {
  try {
    const result = await interviewService.getUserReports(req.user._id, req.query);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const getReportById = async (req, res, next) => {
  try {
    const report = await interviewService.getReportById(req.user._id, req.params.reportId);
    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (err) {
    return next(err);
  }
};

const getReportByInterviewId = async (req, res, next) => {
  try {
    const report = await interviewService.getReportByInterviewId(req.user._id, req.params.interviewId);
    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listReports,
  getReportById,
  getReportByInterviewId,
};
