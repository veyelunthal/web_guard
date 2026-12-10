const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });

const userProfileSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio: { type: String, maxlength: 300, default: '' },
  college: { type: String, default: '' },
  avatarUrl: { type: String, default: '' }
}, { timestamps: true });

const securityCourseSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  category: { type: String, default: 'Web Security' },
  published: { type: Boolean, default: true }
}, { timestamps: true });

const securityModuleSchema = new Schema({
  course: { type: Schema.Types.ObjectId, ref: 'SecurityCourse', required: true },
  title: { type: String, required: true },
  summary: { type: String, default: '' },
  content: { type: String, default: '' },
  order: { type: Number, default: 1 }
}, { timestamps: true });

const vulnerabilityLabSchema = new Schema({
  module: { type: Schema.Types.ObjectId, ref: 'SecurityModule', required: true },
  title: { type: String, required: true },
  vulnerabilityType: { type: String, enum: ['SQL Injection', 'Cross-Site Scripting (XSS)', 'Authentication', 'Secure Coding'], required: true },
  scenario: { type: String, required: true },
  task: { type: String, required: true },
  expectedKeywords: [{ type: String }],
  hint: { type: String, default: '' }
}, { timestamps: true });

const labAttemptSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lab: { type: Schema.Types.ObjectId, ref: 'VulnerabilityLab', required: true },
  answer: { type: String, required: true, maxlength: 2000 },
  passed: { type: Boolean, default: false },
  score: { type: Number, min: 0, max: 100, default: 0 },
  feedback: { type: String, default: '' }
}, { timestamps: true });

const securityFindingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  attempt: { type: Schema.Types.ObjectId, ref: 'LabAttempt', required: true },
  title: { type: String, required: true },
  severity: { type: String, enum: ['Info', 'Low', 'Medium', 'High'], default: 'Info' },
  recommendation: { type: String, required: true }
}, { timestamps: true });

const learningProgressSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: Schema.Types.ObjectId, ref: 'SecurityCourse', required: true },
  completedLabs: [{ type: Schema.Types.ObjectId, ref: 'VulnerabilityLab' }],
  completedModules: [{ type: Schema.Types.ObjectId, ref: 'SecurityModule' }],
  percent: { type: Number, min: 0, max: 100, default: 0 }
}, { timestamps: true });

module.exports = {
  User: model('User', userSchema),
  UserProfile: model('UserProfile', userProfileSchema),
  SecurityCourse: model('SecurityCourse', securityCourseSchema),
  SecurityModule: model('SecurityModule', securityModuleSchema),
  VulnerabilityLab: model('VulnerabilityLab', vulnerabilityLabSchema),
  LabAttempt: model('LabAttempt', labAttemptSchema),
  SecurityFinding: model('SecurityFinding', securityFindingSchema),
  LearningProgress: model('LearningProgress', learningProgressSchema)
};
