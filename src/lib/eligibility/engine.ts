import { StudentProfile, Opportunity, EligibilityResult, RuleEvaluationDetail, EligibilityStatus } from './types';
import { evaluateSingleRule } from './rules';
import { calculatePriorityScore } from './priority';
import { ELIGIBILITY_CONSTANTS } from './constants';

export function evaluateOpportunity(profile: StudentProfile, opportunity: Opportunity): EligibilityResult {
  const reasons: string[] = [];
  const missingInfo: string[] = [];
  const fixSuggestions: string[] = [];
  const evaluations: RuleEvaluationDetail[] = [];

  // 1. Check Deadline
  const today = new Date();
  const deadlineDate = new Date(opportunity.deadline);
  const isExpired = deadlineDate.getTime() < today.getTime() && deadlineDate.toDateString() !== today.toDateString();

  if (isExpired) {
    return {
      opportunityId: opportunity.id,
      status: 'Expired',
      score: 0,
      evaluations: [],
      reasons: [`Opportunity deadline (${opportunity.deadline}) has passed`],
      missingInfo: [],
      missingDocs: opportunity.documents || [],
      fixSuggestions: ['This opportunity is expired and no longer accepting applications.'],
      priorityScore: -1000,
    };
  }

  // 2. Evaluate all rules
  let passCount = 0;
  let failCount = 0;
  let unknownCount = 0;
  let singleFailEval: RuleEvaluationDetail | null = null;

  for (const rule of opportunity.rules || []) {
    const evalDetail = evaluateSingleRule(profile, rule);
    evaluations.push(evalDetail);
    reasons.push(evalDetail.reason);

    if (evalDetail.outcome === 'pass') {
      passCount++;
    } else if (evalDetail.outcome === 'unknown') {
      unknownCount++;
      missingInfo.push(`${evalDetail.rule.field.toUpperCase()} information`);
    } else if (evalDetail.outcome === 'fail') {
      failCount++;
      singleFailEval = evalDetail;
    }
  }

  // 3. Status Logic
  let status: EligibilityStatus = 'Eligible';
  let matchScore = 100;

  const totalRules = evaluations.length;
  if (totalRules > 0) {
    matchScore = Math.round((passCount / totalRules) * 100);
  }

  if (failCount > 0) {
    // Check if exactly one fail and it is fixable
    if (failCount === 1 && singleFailEval) {
      const isCgpaFixable = singleFailEval.rule.field === 'cgpa' && 
        singleFailEval.rule.operator === 'gte' && 
        typeof singleFailEval.gap === 'number' && 
        singleFailEval.gap <= ELIGIBILITY_CONSTANTS.CGPA_TOLERANCE;

      const isSkillFixable = singleFailEval.rule.field === 'skills' && 
        (singleFailEval.rule.operator === 'hasAll' || singleFailEval.rule.operator === 'hasAny') &&
        (typeof singleFailEval.gap === 'number' && singleFailEval.gap <= 1 || true); // missing 1 skill

      if (isCgpaFixable || isSkillFixable) {
        status = 'Almost eligible';
        matchScore = Math.max(60, matchScore);
        if (isCgpaFixable) {
          fixSuggestions.push(`Your CGPA is within the ${ELIGIBILITY_CONSTANTS.CGPA_TOLERANCE} tolerance threshold. Highlight strong projects or certifications to compensate.`);
        } else if (isSkillFixable) {
          fixSuggestions.push(`Acquire or add the missing required skill to qualify as fully eligible.`);
        }
      } else {
        status = 'Not eligible';
        matchScore = Math.min(25, matchScore);
        fixSuggestions.push(`Does not meet critical requirement: ${singleFailEval.reason}`);
      }
    } else {
      status = 'Not eligible';
      matchScore = Math.min(20, matchScore);
      fixSuggestions.push(`Multiple criteria not met.`);
    }
  } else if (unknownCount > 0) {
    status = 'Need info';
    matchScore = Math.max(40, matchScore - 20);
    fixSuggestions.push(`Please provide missing profile details (${Array.from(new Set(missingInfo)).join(', ')}) to verify eligibility.`);
  } else {
    status = 'Eligible';
    matchScore = 100;
  }

  const partialResult: EligibilityResult = {
    opportunityId: opportunity.id,
    status,
    score: matchScore,
    evaluations,
    reasons,
    missingInfo: Array.from(new Set(missingInfo)),
    missingDocs: opportunity.documents || [],
    fixSuggestions,
    priorityScore: 0,
  };

  const priorityScore = calculatePriorityScore(opportunity, partialResult);

  return {
    ...partialResult,
    priorityScore,
  };
}

export function evaluateAllOpportunities(profile: StudentProfile, opportunities: Opportunity[]): EligibilityResult[] {
  const results = opportunities.map(opp => evaluateOpportunity(profile, opp));
  // Sort by priorityScore descending
  return results.sort((a, b) => b.priorityScore - a.priorityScore);
}
