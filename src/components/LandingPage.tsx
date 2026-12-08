import React, { useState } from 'react';
import { Opportunity, StudentProfile, evaluateAllOpportunities, ELIGIBILITY_CONSTANTS } from '../lib/eligibility';
import opportunitiesData from '../data/opportunities.json';
import { ArrowRight, Check, AlertTriangle, XCircle, Shield, User, Terminal } from 'lucide-react';

interface LandingPageProps {
  onLaunchStudent: () => void;
  onLaunchAdmin: () => void;
}

const SAMPLE_PROFILES_DEMO: Record<string, { label: string; profile: StudentProfile }> = {
  eligible: {
    label: 'Profile A: High Achiever (CGPA 8.6, CSE)',
    profile: {
      name: 'Alex Johnson',
      branch: 'CSE',
      year: 3,
      cgpa: 8.6,
      state: 'Maharashtra',
      skills: ['Python', 'React', 'Data Structures', 'Java'],
      category: 'General',
      familyIncome: 450000,
    }
  },
  almost: {
    label: 'Profile B: Almost Eligible (CGPA 7.2)',
    profile: {
      name: 'Priya Sharma',
      branch: 'CSE',
      year: 3,
      cgpa: 7.2,
      state: 'Maharashtra',
      skills: ['Python', 'React'],
      category: 'OBC',
      familyIncome: 350000,
    }
  },
  mismatch: {
    label: 'Profile C: Mismatched (Civil Yr 1)',
    profile: {
      name: 'Rahul Menon',
      branch: 'Civil',
      year: 1,
      cgpa: 5.8,
      state: 'Kerala',
      skills: ['AutoCAD'],
      category: 'General',
      familyIncome: 800000,
    }
  }
};

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchStudent, onLaunchAdmin }) => {
  const [activeProfileKey, setActiveProfileKey] = useState<string>('eligible');
  const currentProfile = SAMPLE_PROFILES_DEMO[activeProfileKey].profile;
  const evaluationResults = evaluateAllOpportunities(currentProfile, opportunitiesData as Opportunity[]);

  return (
    <div className="min-h-screen bg-ground text-ink font-courier text-[13px] leading-[1.8] select-none">
      {/* 1. Fixed 58px Nav */}
      <nav className="h-[58px] border-b border-hairline bg-ground fixed top-0 left-0 right-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="font-editorial text-lg font-bold tracking-tight text-ink">
            Campus<span className="text-ink-blue italic">Radar</span>
          </span>
          <span className="text-[11px] text-muted-ink hidden sm:inline-block border-l border-hairline pl-4">
            [SYS_VERSION: 2.4.0]
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onLaunchStudent}
            className="px-4 py-1.5 border border-ink-blue text-ink-blue hover:bg-secondary-ground text-xs font-bold transition-colors"
          >
            Student View
          </button>
          <button
            onClick={onLaunchAdmin}
            className="px-4 py-1.5 border border-ink text-ink hover:bg-secondary-ground text-xs font-bold transition-colors"
          >
            Admin Office
          </button>
        </div>
      </nav>

      {/* Spacer for fixed nav */}
      <div className="h-[58px]"></div>

      {/* 2. Hero Section */}
      <header className="border-b border-hairline px-6 py-20 lg:py-32 max-w-7xl mx-auto">
        <div className="max-w-3xl space-y-8">
          <div className="inline-block border border-ink-blue px-3 py-1 text-ink-blue text-xs">
            EXPLAINABLE RULE-BASED ELIGIBILITY ENGINE
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal leading-[1.2] text-ink">
            Never miss an <span className="text-ink-blue italic font-editorial">opportunity</span> you were <span className="text-ink-blue italic font-editorial">eligible</span> for.
          </h1>
          <p className="text-secondary-ink text-sm sm:text-base max-w-2xl leading-[1.8]">
            Circulars are scattered across WhatsApp and PDFs. Students miss scholarships and hackathons not for lack of merit, but lack of deterministic verification. CampusRadar evaluates your exact profile against structured rules with zero LLM hallucination.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={onLaunchStudent}
              className="px-6 py-3 border border-ink-blue text-ink-blue hover:bg-secondary-ground font-bold text-xs flex items-center space-x-2 transition-colors"
            >
              <span>Launch Student Radar</span>
              <ArrowRight className="w-4 h-4 text-ink-blue" />
            </button>
            <button
              onClick={onLaunchAdmin}
              className="px-6 py-3 border border-ink text-ink hover:bg-secondary-ground font-bold text-xs flex items-center space-x-2 transition-colors"
            >
              <span>Open Admin Office</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Problem / Approach Two-Column Section with Hairline Rows */}
      <section className="border-b border-hairline max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-hairline">
          {/* Column 1: The Problem */}
          <div className="p-8 sm:p-12 space-y-6">
            <div className="text-xs uppercase tracking-wider text-muted-ink font-bold">
              // 01. THE PROBLEM
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-ink">
              Scattered circulars and <span className="text-ink-blue italic">opaque</span> requirements.
            </h2>
            <div className="space-y-4 text-secondary-ink text-xs sm:text-sm">
              <div className="border-b border-hairline pb-4">
                <strong className="text-ink block mb-1">WhatsApp & PDF Silos</strong>
                Announcements arrive unformatted. Students spend hours deciphering eligibility fine print.
              </div>
              <div className="border-b border-hairline pb-4">
                <strong className="text-ink block mb-1">Missed Deadlines</strong>
                Without urgency sorting and document checklists, high-value fellowships slip past unnoticed.
              </div>
              <div>
                <strong className="text-ink block mb-1">Guesswork Rejection</strong>
                Applying blindly results in administrative rejection due to minor branch or CGPA discrepancies.
              </div>
            </div>
          </div>

          {/* Column 2: The Approach */}
          <div className="p-8 sm:p-12 space-y-6 bg-secondary-ground">
            <div className="text-xs uppercase tracking-wider text-ink-blue font-bold">
              // 02. THE APPROACH
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-ink">
              Deterministic rules and <span className="text-ink-blue italic">explainable</span> logic.
            </h2>
            <div className="space-y-4 text-secondary-ink text-xs sm:text-sm">
              <div className="border-b border-hairline pb-4">
                <strong className="text-ink block mb-1">Pure TypeScript Engine</strong>
                Matching runs locally in your browser. Student data never touches external LLMs during evaluation.
              </div>
              <div className="border-b border-hairline pb-4">
                <strong className="text-ink block mb-1">Precise Gap Analysis</strong>
                Almost eligible items identify exact numerical gaps (e.g. CGPA gap 0.3) with actionable fix suggestions.
              </div>
              <div>
                <strong className="text-ink block mb-1">Admin Office Parser</strong>
                Admins paste circulars; server-side Gemini parses structured opportunity JSON with Zod validation.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Demonstration Section with aria-pressed variant buttons */}
      <section className="border-b border-hairline max-w-7xl mx-auto p-8 sm:p-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-hairline pb-6">
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-ink-blue font-bold">// 03. LIVE ENGINE DEMO</span>
            <h2 className="font-editorial text-2xl sm:text-4xl text-ink">
              Test the engine <span className="text-ink-blue italic">instantly</span>.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SAMPLE_PROFILES_DEMO).map(([key, demo]) => {
              const isPressed = activeProfileKey === key;
              return (
                <button
                  key={key}
                  role="button"
                  aria-pressed={isPressed}
                  onClick={() => setActiveProfileKey(key)}
                  className={`px-3 py-1.5 text-xs font-bold transition-all border ${
                    isPressed
                      ? 'border-ink-blue text-ink-blue bg-secondary-ground underline'
                      : 'border-hairline text-secondary-ink hover:text-ink'
                  }`}
                >
                  {demo.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Evaluation Results Preview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {evaluationResults.slice(0, 3).map((res) => {
            const opp = (opportunitiesData as Opportunity[]).find(o => o.id === res.opportunityId);
            if (!opp) return null;
            return (
              <div key={res.opportunityId} className="border border-hairline p-6 bg-ground space-y-4">
                <div className="flex justify-between items-center text-xs border-b border-hairline pb-2">
                  <span className="font-bold text-ink-blue">{opp.type}</span>
                  <span className="border border-hairline px-2 py-0.5 text-[11px] text-secondary-ink">
                    {res.status}
                  </span>
                </div>
                <h3 className="font-editorial text-lg text-ink font-normal">{opp.title}</h3>
                <p className="text-secondary-ink text-xs line-clamp-2">{opp.description}</p>
                <div className="border-t border-hairline pt-3 text-[11px] text-muted-ink space-y-1">
                  <div><strong>Reason:</strong> {res.reasons[0]}</div>
                  {res.fixSuggestions[0] && (
                    <div className="text-ink-blue"><strong>Fix:</strong> {res.fixSuggestions[0]}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. "How decisions are made" section built from engine's constants */}
      <section className="border-b border-hairline max-w-7xl mx-auto p-8 sm:p-16 space-y-8 bg-secondary-ground">
        <div className="max-w-2xl space-y-3">
          <span className="text-xs uppercase tracking-wider text-ink-blue font-bold">// 04. GOVERNANCE & CONSTANTS</span>
          <h2 className="font-editorial text-2xl sm:text-4xl text-ink">
            How decisions are <span className="text-ink-blue italic">made</span>.
          </h2>
          <p className="text-secondary-ink text-xs sm:text-sm">
            Our eligibility engine operates on strict deterministic thresholds defined in code constants, ensuring absolute consistency and zero algorithmic bias.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 pt-4">
          <div className="border border-hairline p-6 bg-ground space-y-3">
            <div className="text-xs font-bold text-ink-blue">CGPA TOLERANCE CONSTANT</div>
            <div className="font-editorial text-3xl text-ink">± {ELIGIBILITY_CONSTANTS.CGPA_TOLERANCE}</div>
            <p className="text-secondary-ink text-xs">
              If a student's CGPA is within {ELIGIBILITY_CONSTANTS.CGPA_TOLERANCE} points of the minimum cutoff, the engine classifies the opportunity as <strong className="text-ink">Almost eligible</strong> and calculates precise remedial guidance.
            </p>
          </div>

          <div className="border border-hairline p-6 bg-ground space-y-3">
            <div className="text-xs font-bold text-ink-blue">URGENCY WINDOW CONSTANT</div>
            <div className="font-editorial text-3xl text-ink">{ELIGIBILITY_CONSTANTS.URGENCY_WINDOW_DAYS} DAYS</div>
            <p className="text-secondary-ink text-xs">
              Opportunities with deadlines falling within {ELIGIBILITY_CONSTANTS.URGENCY_WINDOW_DAYS} days are automatically escalated to top priority rank to prevent last-minute student dropouts.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Close with CampusRadar wordmark spread across the page */}
      <footer className="border-b border-hairline py-20 px-6 overflow-hidden text-center bg-ground">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-xs uppercase tracking-wider text-muted-ink">
            [CAMPUSRADAR_ENGINE_READY]
          </div>
          <div className="font-editorial text-5xl sm:text-9xl font-normal text-ink tracking-tighter uppercase whitespace-nowrap overflow-hidden opacity-90">
            CAMPUS<span className="text-ink-blue italic">RADAR</span>
          </div>
          <p className="text-secondary-ink text-xs max-w-md mx-auto">
            Empowering students with verifiable opportunity matching and campus administrators with structured circular parsing.
          </p>
          <div className="pt-4 flex justify-center space-x-6">
            <button
              onClick={onLaunchStudent}
              className="text-xs text-ink-blue underline hover:font-bold"
            >
              Student Portal
            </button>
            <button
              onClick={onLaunchAdmin}
              className="text-xs text-ink underline hover:font-bold"
            >
              Admin Office
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
