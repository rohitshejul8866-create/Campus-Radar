import { StudentProfile, RuleDefinition, RuleEvaluationDetail } from './types';
import { ELIGIBILITY_CONSTANTS } from './constants';

export function evaluateSingleRule(profile: StudentProfile, rule: RuleDefinition): RuleEvaluationDetail {
  const { field, operator, value } = rule;

  // Check if profile field is missing / unknown
  if (field === 'cgpa' && (profile.cgpa === undefined || profile.cgpa === null || isNaN(profile.cgpa))) {
    return { rule, outcome: 'unknown', reason: 'CGPA not specified in profile' };
  }
  if (field === 'year' && (profile.year === undefined || profile.year === null || isNaN(profile.year))) {
    return { rule, outcome: 'unknown', reason: 'Academic year not specified in profile' };
  }
  if (field === 'branch' && (!profile.branch || profile.branch.trim() === '')) {
    return { rule, outcome: 'unknown', reason: 'Branch not specified in profile' };
  }
  if (field === 'state' && (!profile.state || profile.state.trim() === '')) {
    return { rule, outcome: 'unknown', reason: 'State not specified in profile' };
  }
  if (field === 'skills' && !profile.skills) {
    return { rule, outcome: 'unknown', reason: 'Skills not specified in profile' };
  }

  switch (operator) {
    case 'gte': {
      const targetVal = Number(value);
      const studentVal = Number(profile[field as keyof StudentProfile]);
      if (studentVal >= targetVal) {
        return {
          rule,
          outcome: 'pass',
          reason: `${field.toUpperCase()} ${studentVal} meets or exceeds required minimum of ${targetVal}`,
        };
      } else {
        const gap = Number((targetVal - studentVal).toFixed(2));
        return {
          rule,
          outcome: 'fail',
          gap,
          reason: `${field.toUpperCase()} ${studentVal} is below required minimum of ${targetVal} (gap: ${gap})`,
        };
      }
    }

    case 'lte': {
      const targetVal = Number(value);
      const studentVal = Number(profile[field as keyof StudentProfile]);
      if (studentVal <= targetVal) {
        return {
          rule,
          outcome: 'pass',
          reason: `${field.toUpperCase()} ${studentVal} is within maximum limit of ${targetVal}`,
        };
      } else {
        const gap = Number((studentVal - targetVal).toFixed(2));
        return {
          rule,
          outcome: 'fail',
          gap,
          reason: `${field.toUpperCase()} ${studentVal} exceeds maximum limit of ${targetVal} (excess: ${gap})`,
        };
      }
    }

    case 'in': {
      const allowedList = Array.isArray(value) ? value.map(v => String(v).trim().toLowerCase()) : [String(value).trim().toLowerCase()];
      const studentValStr = String(profile[field as keyof StudentProfile] || '').trim().toLowerCase();

      const allowsAll = allowedList.some(item => item === 'all' || item === 'any');
      const matches = allowsAll || allowedList.includes(studentValStr) || (field === 'branch' && studentValStr.includes('all'));

      if (matches) {
        return {
          rule,
          outcome: 'pass',
          reason: `${field.toUpperCase()} '${profile[field as keyof StudentProfile]}' is eligible`,
        };
      } else {
        const gap = `Not in [${Array.isArray(value) ? value.join(', ') : value}]`;
        return {
          rule,
          outcome: 'fail',
          gap,
          reason: `${field.toUpperCase()} '${profile[field as keyof StudentProfile]}' is not allowed (Allowed: ${Array.isArray(value) ? value.join(', ') : value})`,
        };
      }
    }

    case 'hasAny': {
      if (field !== 'skills') {
        return { rule, outcome: 'pass', reason: 'Field checked' };
      }
      const requiredAny = Array.isArray(value) ? value.map(s => s.toLowerCase().trim()) : [String(value).toLowerCase().trim()];
      const studentSkills = (profile.skills || []).map(s => s.toLowerCase().trim());

      const hasMatch = requiredAny.some(req => studentSkills.some(s => s.includes(req)));
      if (hasMatch) {
        return {
          rule,
          outcome: 'pass',
          reason: `Matches required skill(s) from list`,
        };
      } else {
        const gap = `Missing any of: ${Array.isArray(value) ? value.join(', ') : value}`;
        return {
          rule,
          outcome: 'fail',
          gap,
          reason: `Missing required skills. Needed one of: ${Array.isArray(value) ? value.join(', ') : value}`,
        };
      }
    }

    case 'hasAll': {
      if (field !== 'skills') {
        return { rule, outcome: 'pass', reason: 'Field checked' };
      }
      const requiredAll = Array.isArray(value) ? value.map(s => s.toLowerCase().trim()) : [String(value).toLowerCase().trim()];
      const studentSkills = (profile.skills || []).map(s => s.toLowerCase().trim());

      const missing = requiredAll.filter(req => !studentSkills.some(s => s.includes(req)));

      if (missing.length === 0) {
        return {
          rule,
          outcome: 'pass',
          reason: `All required skills present`,
        };
      } else {
        return {
          rule,
          outcome: 'fail',
          gap: missing.length,
          reason: `Missing required skill(s): ${missing.join(', ')}`,
        };
      }
    }

    default:
      return { rule, outcome: 'pass', reason: 'Rule evaluated' };
  }
}
