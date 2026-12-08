import React, { useState } from 'react';
import { Opportunity, EligibilityResult, EligibilityStatus } from '../lib/eligibility';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  HelpCircle, 
  Clock, 
  ExternalLink, 
  FileText, 
  Calendar, 
  Building2, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';

interface RadarResultsProps {
  opportunities: Opportunity[];
  results: EligibilityResult[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const STATUS_CONFIG: Record<EligibilityStatus, { label: string; icon: any; badgeClass: string; borderClass: string; textClass: string }> = {
  Eligible: {
    label: 'Eligible',
    icon: CheckCircle2,
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    borderClass: 'border-emerald-500/30 hover:border-emerald-500/60',
    textClass: 'text-emerald-400',
  },
  'Almost eligible': {
    label: 'Almost Eligible',
    icon: AlertTriangle,
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    borderClass: 'border-amber-500/30 hover:border-amber-500/60',
    textClass: 'text-amber-400',
  },
  'Need info': {
    label: 'Need Info',
    icon: HelpCircle,
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    borderClass: 'border-blue-500/30 hover:border-blue-500/60',
    textClass: 'text-blue-400',
  },
  'Not eligible': {
    label: 'Not Eligible',
    icon: XCircle,
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    borderClass: 'border-rose-500/20 opacity-75 hover:opacity-100',
    textClass: 'text-rose-400',
  },
  Expired: {
    label: 'Expired',
    icon: Clock,
    badgeClass: 'bg-slate-700/30 text-slate-400 border-slate-700/50',
    borderClass: 'border-slate-800 opacity-60',
    textClass: 'text-slate-400',
  },
};

export const RadarResults: React.FC<RadarResultsProps> = ({ opportunities, results, isLoading, error, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-400 text-sm font-medium">Scanning campus opportunities and evaluating rules...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto my-12">
        <XCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h3 className="text-lg font-semibold text-rose-300">Failed to Load Opportunities</h3>
        <p className="text-sm text-slate-300">{error}</p>
        <button
          onClick={onRefresh}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-medium transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Combine opportunities with results
  const combined = opportunities.map(opp => {
    const res = results.find(r => r.opportunityId === opp.id) || {
      opportunityId: opp.id,
      status: 'Not eligible' as EligibilityStatus,
      score: 0,
      evaluations: [],
      reasons: ['Not evaluated'],
      missingInfo: [],
      missingDocs: opp.documents || [],
      fixSuggestions: [],
      priorityScore: 0,
    };
    return { opportunity: opp, result: res };
  });

  // Filter
  const filtered = combined.filter(({ opportunity, result }) => {
    const matchesSearch = opportunity.title.toLowerCase().includes(search.toLowerCase()) ||
      opportunity.organization.toLowerCase().includes(search.toLowerCase()) ||
      opportunity.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'All' || opportunity.type === typeFilter;
    const matchesStatus = statusFilter === 'All' || result.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Sort by priorityScore descending
  filtered.sort((a, b) => b.result.priorityScore - a.result.priorityScore);

  const getDaysLeft = (deadline: string) => {
    const today = new Date();
    const dDate = new Date(deadline);
    const diffTime = dDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Controls: Search & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-4 justify-between items-center shadow-xl">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search scholarships, hackathons, companies..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Types</option>
              <option value="Scholarship">Scholarships</option>
              <option value="Hackathon">Hackathons</option>
              <option value="Internship">Internships</option>
              <option value="Competition">Competitions</option>
              <option value="Fellowship">Fellowships</option>
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Eligible">Eligible</option>
            <option value="Almost eligible">Almost Eligible</option>
            <option value="Need info">Need Info</option>
            <option value="Not eligible">Not Eligible</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <HelpCircle className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-lg font-semibold text-slate-300">No matching opportunities found</h3>
          <p className="text-sm text-slate-500">Try adjusting your search terms or filters.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(({ opportunity, result }) => {
            const config = STATUS_CONFIG[result.status] || STATUS_CONFIG['Not eligible'];
            const StatusIcon = config.icon;
            const daysLeft = getDaysLeft(opportunity.deadline);
            const isUrgent = daysLeft >= 0 && daysLeft <= 7 && result.status === 'Eligible';
            const isExpanded = expandedCardId === opportunity.id;

            return (
              <div
                key={opportunity.id}
                className={`bg-slate-900 border rounded-2xl p-6 transition-all shadow-lg ${config.borderClass} ${
                  isUrgent ? 'ring-2 ring-emerald-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/20' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Status Badge (Text + Icon) */}
                      <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.badgeClass}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>{config.label}</span>
                      </span>

                      {/* Urgency Badge */}
                      {isUrgent && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-slate-950 animate-pulse">
                          <Sparkles className="w-3 h-3" />
                          <span>Urgent! Due in {daysLeft} days</span>
                        </span>
                      )}

                      {/* Type Badge */}
                      <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700">
                        {opportunity.type}
                      </span>

                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>{opportunity.organization}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white hover:text-blue-400 transition-colors">
                      {opportunity.title}
                    </h3>

                    <p className="text-sm text-slate-300 line-clamp-2">
                      {opportunity.description}
                    </p>
                  </div>

                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3">
                    <div className="text-right">
                      <span className="block text-xs text-slate-400">Stipend / Reward</span>
                      <span className="text-sm font-bold text-emerald-400">{opportunity.stipendOrReward}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {opportunity.link && (
                        <a
                          href={opportunity.link}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center space-x-1 shadow-md shadow-blue-600/20"
                        >
                          <span>Apply Now</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => setExpandedCardId(isExpanded ? null : opportunity.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium transition-colors flex items-center space-x-1 border border-slate-700"
                      >
                        <span>{isExpanded ? 'Less' : 'Explain'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Deadline & Quick info bar */}
                <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Deadline: <strong className="text-slate-200">{opportunity.deadline}</strong></span>
                    </span>
                    <span>•</span>
                    <span className={daysLeft < 0 ? 'text-rose-400' : daysLeft <= 7 ? 'text-amber-400 font-medium' : ''}>
                      {daysLeft < 0 ? 'Expired' : daysLeft === 0 ? 'Due Today!' : `${daysLeft} days remaining`}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400">
                    Match Confidence: <strong className="text-blue-400">{result.score}%</strong>
                  </div>
                </div>

                {/* Expanded Details: Reasons, Fix Suggestions & Document Checklist */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-800 bg-slate-950/60 -mx-6 -mb-6 p-6 rounded-b-2xl space-y-4 animate-fadeIn">
                    {/* Explainable Reasons */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Eligibility Analysis</h4>
                      <ul className="space-y-1.5">
                        {result.reasons.map((reason, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></span>
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Fix Suggestions for Almost Eligible */}
                    {result.status === 'Almost eligible' && result.fixSuggestions.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>How to become fully eligible</span>
                        </h4>
                        <ul className="space-y-1 mt-1">
                          {result.fixSuggestions.map((suggestion, idx) => (
                            <li key={idx} className="text-xs text-amber-200/90">• {suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Documents Checklist */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 text-blue-400" />
                        <span>Required Documents Checklist</span>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(opportunity.documents || []).map((doc, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-300"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            <span>{doc}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
