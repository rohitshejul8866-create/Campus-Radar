import { StudentProfile, Opportunity, evaluateOpportunity } from './eligibility';

/**
 * Seeded pseudo-random generator or deterministic generator for sample student profiles
 */
export function generateSampleProfiles(count = 50): StudentProfile[] {
  const branches = ['CSE', 'IT', 'ECE', 'AI/ML', 'Mechanical', 'Civil', 'Electrical'];
  const states = ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'Kerala'];
  const skillPool = ['Python', 'Java', 'React', 'Machine Learning', 'Data Structures', 'C++', 'Node.js', 'AutoCAD'];

  const profiles: StudentProfile[] = [];

  for (let i = 1; i <= count; i++) {
    // Deterministic pseudo-random variation based on index i
    const seed = i * 2654435761 % 2**32;
    const cgpa = Number((5.5 + (seed % 45) / 10).toFixed(2)); // CGPA between 5.5 and 10.0
    const year = (i % 4) + 1; // 1 to 4
    const branch = branches[i % branches.length];
    const state = states[i % states.length];
    
    // Pick 2-4 skills
    const numSkills = (i % 3) + 2;
    const skills: string[] = [];
    for (let s = 0; s < numSkills; s++) {
      const skillIdx = (i + s * 3) % skillPool.length;
      if (!skills.includes(skillPool[skillIdx])) {
        skills.push(skillPool[skillIdx]);
      }
    }

    profiles.push({
      name: `Sample Student ${i}`,
      rollNumber: `ST2026${100 + i}`,
      branch,
      year,
      cgpa,
      state,
      skills,
      category: i % 2 === 0 ? 'General' : 'OBC',
      familyIncome: 300000 + (i * 25000) % 600000,
    });
  }

  return profiles;
}

export interface AnalyticsData {
  totalOpportunities: number;
  byType: Record<string, number>;
  opportunityEligibleCounts: { id: string; title: string; type: string; eligibleCount: number; matchRate: number }[];
  lowestMatchOpportunities: { id: string; title: string; matchRate: number }[];
  commonMissingRequirements: { requirement: string; count: number }[];
}

export function computeAnalytics(opportunities: Opportunity[]): AnalyticsData {
  const sampleProfiles = generateSampleProfiles(40);
  const totalOpportunities = opportunities.length;

  const byType: Record<string, number> = {
    Scholarship: 0,
    Hackathon: 0,
    Internship: 0,
    Competition: 0,
    Fellowship: 0,
  };

  opportunities.forEach(opp => {
    if (byType[opp.type] !== undefined) {
      byType[opp.type]++;
    } else {
      byType[opp.type] = 1;
    }
  });

  const missingReqCounts: Record<string, number> = {};
  const opportunityEligibleCounts = opportunities.map(opp => {
    let eligibleCount = 0;
    sampleProfiles.forEach(profile => {
      const res = evaluateOpportunity(profile, opp);
      if (res.status === 'Eligible' || res.status === 'Almost eligible') {
        eligibleCount++;
      }
      // Track reasons for failures
      if (res.status === 'Not eligible') {
        res.reasons.forEach(reason => {
          // Normalize common messages
          let key = reason;
          if (reason.includes('CGPA')) key = 'CGPA below required cutoff';
          else if (reason.includes('Branch')) key = 'Branch not allowed';
          else if (reason.includes('Year')) key = 'Academic year mismatch';
          else if (reason.includes('Missing skill')) key = 'Missing required technical skill';
          
          missingReqCounts[key] = (missingReqCounts[key] || 0) + 1;
        });
      }
    });

    const matchRate = Math.round((eligibleCount / sampleProfiles.length) * 100);
    return {
      id: opp.id,
      title: opp.title,
      type: opp.type,
      eligibleCount,
      matchRate,
    };
  });

  // Sort by lowest match rate
  const sortedByMatch = [...opportunityEligibleCounts].sort((a, b) => a.matchRate - b.matchRate);
  const lowestMatchOpportunities = sortedByMatch.slice(0, 5).map(o => ({ id: o.id, title: o.title, matchRate: o.matchRate }));

  // Sort common missing requirements
  const commonMissingRequirements = Object.entries(missingReqCounts)
    .map(([requirement, count]) => ({ requirement, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalOpportunities,
    byType,
    opportunityEligibleCounts,
    lowestMatchOpportunities,
    commonMissingRequirements,
  };
}
