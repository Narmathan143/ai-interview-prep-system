const { JOB_ROLES, getJobRoleBySlug } = require('../config/jobRoles');
const { getRoleQuestionStats } = require('../config/questionBank');
const ApiError = require('../utils/apiError');

const enrichRole = (role) => {
  const stats = getRoleQuestionStats(role.slug);
  return {
    ...role,
    availableQuestionCount: stats.total,
    supportedQuestionCounts: [10, 20, 50, 100],
    questionCategories: stats.categories,
  };
};

const listJobRoles = (req, res) => {
  const { category, search } = req.query;
  let roles = [...JOB_ROLES];

  if (category) {
    const normalizedCategory = String(category).trim().toLowerCase();
    roles = roles.filter((role) => role.category.toLowerCase() === normalizedCategory);
  }

  if (search) {
    const query = String(search).trim().toLowerCase();
    roles = roles.filter(
      (role) =>
        role.title.toLowerCase().includes(query) ||
        role.description.toLowerCase().includes(query) ||
        role.skills.some((skill) => skill.toLowerCase().includes(query))
    );
  }

  return res.status(200).json({
    success: true,
    data: {
      count: roles.length,
      jobRoles: roles.map(enrichRole),
    },
  });
};

const getJobRole = (req, res, next) => {
  const role = getJobRoleBySlug(req.params.slug);
  if (!role) {
    return next(new ApiError(404, `Job role "${req.params.slug}" not found.`, 'JOB_ROLE_NOT_FOUND'));
  }

  return res.status(200).json({
    success: true,
    data: {
      jobRole: enrichRole(role),
    },
  });
};

module.exports = {
  listJobRoles,
  getJobRole,
};
