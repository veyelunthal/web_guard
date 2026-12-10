require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const { User, UserProfile, SecurityCourse, SecurityModule, VulnerabilityLab } = require('./models');

async function seed() {
  await connectDB();
  await Promise.all([VulnerabilityLab.deleteMany({}), SecurityModule.deleteMany({}), SecurityCourse.deleteMany({})]);
  let admin = await User.findOne({ email: 'student@webguard.dev' });
  if (!admin) admin = await User.create({
    name: 'WebGuard Demo Student', email: 'student@webguard.dev',
    password: await bcrypt.hash('Student@123', 12), role: 'admin'
  });
  await UserProfile.findOneAndUpdate({ user: admin._id }, { user: admin._id, bio: 'Learning secure web development.' }, { upsert: true });
  const course = await SecurityCourse.create({
    title: 'Web Application Security Foundations',
    description: 'Learn common web vulnerabilities and how to prevent them through practical, safe exercises.',
    level: 'Beginner', category: 'OWASP Top 10'
  });
  const moduleData = [
    { title: 'SQL Injection Prevention', summary: 'Understand unsafe query construction and parameterized queries.', content: 'SQL injection happens when untrusted input changes the structure of a database query. Prevent it with parameterized queries, safe ORM methods, and least-privilege database accounts.', type: 'SQL Injection', scenario: 'A sign-in form accepts an email and password. The developer concatenates user input into a SQL statement.', task: 'Explain how parameterized queries prevent SQL injection. Include the words parameterized, input, and query.', keywords: ['parameterized', 'input', 'query'], hint: 'Treat user input as data, not as part of SQL syntax. Use placeholders and bind values.' },
    { title: 'Cross-Site Scripting (XSS)', summary: 'Learn how output encoding and safe DOM APIs prevent script injection.', content: 'XSS occurs when untrusted content is rendered as executable browser code. Use contextual output encoding, safe DOM APIs such as textContent, and a Content Security Policy as defense in depth.', type: 'Cross-Site Scripting (XSS)', scenario: 'A profile page displays a user-provided display name. The page inserts it as HTML instead of text.', task: 'Describe how to safely display user-provided content. Include output encoding, textContent, and untrusted input.', keywords: ['output encoding', 'textcontent', 'untrusted input'], hint: 'Render user content as text and encode it for the output context.' },
    { title: 'Authentication Security', summary: 'Review password storage, session handling, and multi-factor authentication.', content: 'Store passwords using a slow password hash such as bcrypt or Argon2. Use secure, HttpOnly, SameSite cookies for sessions, rate-limit login attempts, and offer multi-factor authentication.', type: 'Authentication', scenario: 'An application stores readable passwords and never limits repeated login attempts.', task: 'Recommend safer password storage and login protections. Include hashing, rate limiting, and multi-factor authentication.', keywords: ['hashing', 'rate limiting', 'multi-factor authentication'], hint: 'Never store plaintext passwords. Add defenses against repeated guessing.' },
    { title: 'Secure Coding Practices', summary: 'Apply validation, least privilege, and secure configuration.', content: 'Validate data on the server, use least privilege, keep dependencies updated, protect secrets in environment variables, and log security-relevant events without exposing sensitive data.', type: 'Secure Coding', scenario: 'An API trusts all client-side validation and returns detailed stack traces to users.', task: 'Explain server-side validation and safe error handling. Include validation, least privilege, and secrets.', keywords: ['validation', 'least privilege', 'secrets'], hint: 'Client-side checks improve usability but server-side validation is mandatory.' }
  ];
  for (let i = 0; i < moduleData.length; i++) {
    const d = moduleData[i];
    const module = await SecurityModule.create({ course: course._id, title: d.title, summary: d.summary, content: d.content, order: i + 1 });
    await VulnerabilityLab.create({ module: module._id, title: `${d.title} Lab`, vulnerabilityType: d.type, scenario: d.scenario, task: d.task, expectedKeywords: d.keywords, hint: d.hint });
  }
  console.log('Seed complete. Demo login: student@webguard.dev / Student@123');
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
