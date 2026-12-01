const JOB_ROLES = [
  {
    slug: 'full-stack-developer',
    title: 'Full-Stack Software Developer',
    category: 'Software Engineering',
    description:
      'End-to-end web application development covering frontend interfaces, REST APIs, databases, authentication, and deployment.',
    skills: ['JavaScript', 'HTML/CSS', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Git'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'backend-developer',
    title: 'Backend Developer (Node.js / APIs)',
    category: 'Software Engineering',
    description:
      'Server-side engineering focused on API architecture, database design, security, scalability, and performance tuning.',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'JWT', 'System Design', 'Caching'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'frontend-developer',
    title: 'Frontend Web Developer',
    category: 'Software Engineering',
    description:
      'Building responsive, accessible, and performant user interfaces using modern web technologies.',
    skills: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'DOM APIs', 'Accessibility', 'Web Performance'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'android-developer',
    title: 'Android Developer (Kotlin)',
    category: 'Mobile Development',
    description:
      'Native Android application development using Kotlin, Jetpack components, MVVM architecture, and REST API integration.',
    skills: ['Kotlin', 'Android SDK', 'Jetpack', 'Coroutines', 'Retrofit', 'MVVM', 'Room'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'java-developer',
    title: 'Java Developer',
    category: 'Software Engineering',
    description:
      'Core Java, OOP principles, collections, multithreading, and enterprise backend application development.',
    skills: ['Core Java', 'OOP', 'Collections', 'Multithreading', 'Spring Boot', 'SQL', 'DSA'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'python-developer',
    title: 'Python Developer',
    category: 'Software Engineering',
    description:
      'Python backend services, scripting, data processing, APIs, and problem solving.',
    skills: ['Python', 'OOP', 'APIs', 'Data Structures', 'SQL', 'Testing'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'data-analyst',
    title: 'Data Analyst',
    category: 'Data & Analytics',
    description:
      'Data cleaning, SQL querying, statistical analysis, business metrics, and dashboard storytelling.',
    skills: ['SQL', 'Python', 'Excel', 'Statistics', 'Data Visualization', 'Power BI / Tableau'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'qa-automation-engineer',
    title: 'QA & Test Automation Engineer',
    category: 'Quality Assurance',
    description:
      'Software testing methodologies, API testing, test automation frameworks, and defect lifecycle management.',
    skills: ['Test Planning', 'API Testing', 'Selenium / Playwright', 'Bug Tracking', 'CI/CD'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'web-developer',
    title: 'Web Developer',
    category: 'Software Engineering',
    description:
      'Building modern, responsive websites and web applications covering HTML, CSS, JavaScript, browser APIs, and REST integration.',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'REST APIs', 'Git'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'database-developer',
    title: 'Database Developer',
    category: 'Data & Databases',
    description:
      'Relational and NoSQL database modeling, SQL query optimization, indexing, transactions, and data integrity.',
    skills: ['SQL', 'MongoDB', 'Schema Design', 'Indexing', 'ACID Transactions', 'Query Tuning'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['technical', 'behavioral', 'mixed', 'hr'],
  },
  {
    slug: 'hr-behavioral-general',
    title: 'General HR & Behavioral Interview',
    category: 'HR & Placement Readiness',
    description:
      'Campus placement readiness focusing on communication clarity, STAR method responses, teamwork, and career goals.',
    skills: ['Communication', 'STAR Method', 'Problem Solving', 'Teamwork', 'Leadership'],
    recommendedQuestionCount: 5,
    supportedDifficulties: ['easy', 'medium', 'hard'],
    supportedInterviewTypes: ['hr', 'behavioral'],
  },
];

const getJobRoleBySlug = (slug) =>
  JOB_ROLES.find((role) => role.slug === String(slug || '').trim().toLowerCase()) || null;

module.exports = {
  JOB_ROLES,
  getJobRoleBySlug,
};
