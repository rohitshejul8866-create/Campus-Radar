import { EligibilityResult, Opportunity } from './types';
import { ELIGIBILITY_CONSTANTS } from './constants';

export function calculatePriorityScore(opportunity: Opportunity, evalResult: EligibilityResult): number {
  if (evalResult.status === 'Expired') return -1000;
  if (evalResult.status === 'Not eligible') return -100;
  if (evalResult.status === 'Need info') return 10;

  const today = new Date();
  const deadlineDate = new Date(opportunity.deadline);
  const diffTime = deadlineDate.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Effort weight (lower effort = higher score in ties)
  let effortVal = 2; // Medium
  if (opportunity.effortLevel === 'Low') effortVal = 3;
  if (opportunity.effortLevel === 'High') effortVal = 1;

  // Urgency weight (closer deadline = higher priority)
  const urgencyWeight = Math.max(0, 100 - Math.min(daysLeft, 100));

  if (evalResult.status === 'Eligible') {
    if (daysLeft >= 0 && daysLeft <= ELIGIBILITY_CONSTANTS.URGENCY_WINDOW_DAYS) {
      // Eligible with deadline within 7 days first (highest priority tier: 1000+)
      return 1000 + urgencyWeight * 10 + effortVal;
    } else {
      // Other Eligible (second tier: 800-999)
      return 800 + urgencyWeight + effortVal;
    }
  }

  if (evalResult.status === 'Almost eligible') {
    // Almost eligible (third tier: 500-799)
    return 500 + urgencyWeight + effortVal;
  }

  return 0;
}

/**
 * Comparator for sorting eligibility results as requested:
 * 1. Eligible with deadline within 7 days first
 * 2. Other Eligible
 * 3. Almost eligible
 * 4. Need info / Not eligible / Expired
 * Ties: earlier deadline (ascending date), then lower effort (or higher priority score).
 */
export function sortEligibilityResults(results: { opportunity: Opportunity; result: EligibilityResult }[]): { opportunity: Opportunity; result: EligibilityResult }[] {
  return results.sort((a, b) => {
    // Primary: compare priorityScore descending
    if (b.result.priorityScore !== a.result.priorityScore) {
      return b.result.priorityScore - a.result.priorityScore;
    }
    // Secondary: earlier deadline (ascending date)
    const dateA = new Date(a.opportunity.deadline).getTime();
    const dateB = new Date(b.opportunity.deadline).getTime();
    if (dateA !== dateB) {
      return dateA - dateB;
    }
    // Tertiary: lower effort (Low > Medium > High)
    const effortMap: Record<string, number> = { 'Low': 3, 'Medium': 2, 'High': 1 };
    const effortA = effortMap[a.opportunity.effortLevel || 'Medium'] || 2;
    const effortB = effortMap[b.opportunity.effortLevel || 'Medium'] || 2;
    return effortB - effortA;
  });
}
