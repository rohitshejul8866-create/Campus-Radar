import React from 'react';
import { Opportunity } from '../lib/eligibility';
import { computeAnalytics } from '../lib/analytics';
import { BarChart3, Users, Award, AlertCircle, TrendingDown, Layers } from 'lucide-react';

interface AdminAnalyticsProps {
  opportunities: Opportunity[];
}

export const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ opportunities }) => {
  const analytics = computeAnalytics(opportunities);

  const typeColors: Record<string, string> = {
    Scholarship: 'bg-emerald-500',
    Hackathon: 'bg-blue-500',
    Internship: 'bg-indigo-500',
    Competition: 'bg-purple-500',
    Fellowship: 'bg-amber-500',
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>Admin Eligibility & Opportunity Analytics</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Computed in real-time from the engine across 40 seeded sample student profiles.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-xl">
          Based on sample data
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-2">
          <span className="text-xs font-medium text-slate-400 flex items-center space-x-1.5">
            <Layers className="w-4 h-4 text-blue-400" />
            <span>Total Opportunities</span>
          </span>
          <div className="text-3xl font-extrabold text-white">{analytics.totalOpportunities}</div>
          <p className="text-xs text-slate-500">Active across 5 categories</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-2">
          <span className="text-xs font-medium text-slate-400 flex items-center space-x-1.5">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Sample Student Cohort</span>
          </span>
          <div className="text-3xl font-extrabold text-white">40</div>
          <p className="text-xs text-slate-500">Seeded generator profiles</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-2">
          <span className="text-xs font-medium text-slate-400 flex items-center space-x-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Avg Match Rate</span>
          </span>
          <div className="text-3xl font-extrabold text-emerald-400">
            {Math.round(
              analytics.opportunityEligibleCounts.reduce((acc, curr) => acc + curr.matchRate, 0) / 
              (analytics.opportunityEligibleCounts.length || 1)
            )}%
          </div>
          <p className="text-xs text-slate-500">Across cohort evaluation</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Opportunities by Type (CSS Bar Chart) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Opportunities by Type</h3>
          <div className="space-y-3 pt-2">
            {Object.entries(analytics.byType).map(([type, count]) => {
              const maxCount = Math.max(...Object.values(analytics.byType), 1);
              const pct = Math.round((count / maxCount) * 100);
              return (
                <div key={type} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-300">
                    <span>{type}</span>
                    <span className="text-slate-400">{count}</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full ${typeColors[type] || 'bg-blue-500'}`}
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lowest Match Rate Opportunities */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
            <TrendingDown className="w-4 h-4 text-rose-400" />
            <span>Opportunities with Lowest Match Rate</span>
          </h3>
          <div className="space-y-3 pt-1">
            {analytics.lowestMatchOpportunities.map(opp => (
              <div key={opp.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-200 line-clamp-1">{opp.title}</span>
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold flex-shrink-0">
                  {opp.matchRate}% Match
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Common Missing Requirements */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          <span>Most Common Missing Requirements (Sample Cohort)</span>
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
          {analytics.commonMissingRequirements.map((req, idx) => (
            <div key={idx} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
              <span className="text-xs font-bold text-amber-400">#{idx + 1} Barrier</span>
              <p className="text-xs font-semibold text-slate-200">{req.requirement}</p>
              <p className="text-[11px] text-slate-500">{req.count} student occurrences</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
