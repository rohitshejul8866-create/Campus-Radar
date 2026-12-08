export type OpportunityType = 'Scholarship' | 'Hackathon' | 'Internship' | 'Competition' | 'Fellowship';

export type EligibilityStatus = 'Eligible' | 'Almost eligible' | 'Not eligible' | 'Need info' | 'Expired';

export type RuleType = 'gte' | 'lte' | 'in' | 'hasAny' | 'hasAll';

export interface RuleDefinition {
  field: 'cgpa' | 'year' | 'branch' | 'state' | 'skills';
  operator: RuleType;
  value: number | string | string[];
}

export interface StudentProfile {
  name?: string;
  rollNumber?: string;
  branch: string; // e.g. "CSE", "ECE", "MECH", "IT", "AI/ML", "Electrical", "Civil", "All"
  year: number; // 1, 2, 3, 4
  cgpa: number; // 0.0 to 10.0
  state: string; // e.g. "Maharashtra", "Karnataka", "Delhi", "All"
  skills: string[]; // e.g. ["Python", "React", "Machine Learning", "Java"]
  category?: string; // e.g. "General", "OBC", "SC", "ST", "EWS"
  familyIncome?: number; // Annual income in INR
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  deadline: string; // YYYY-MM-DD
  stipendOrReward: string; // e.g. "₹50,000 / month"
  description: string;
  link: string;
  rules: RuleDefinition[]; // Explicit structured rules using gte, lte, in, hasAny, hasAll
  documents: string[]; // e.g. ["College ID", "Mark sheet"]
  effortLevel?: 'Low' | 'Medium' | 'High'; // For tie-breaking lower effort
  status: 'published' | 'draft';
  createdAt?: string;
}

export interface RuleEvaluationDetail {
  rule: RuleDefinition;
  outcome: 'pass' | 'fail' | 'unknown';
  reason: string;
  gap?: number | string;
}

export interface EligibilityResult {
  opportunityId: string;
  status: EligibilityStatus;
  score: number; // 0 to 100 confidence/match score
  evaluations: RuleEvaluationDetail[];
  reasons: string[]; // Plain-language reasons
  missingInfo: string[]; // What profile info is missing if status is 'Need info'
  missingDocs: string[]; // Documents checklist
  fixSuggestions: string[]; // Fix suggestions for Almost eligible / Not eligible
  priorityScore: number; // Calculated priority rank
}
