import React, { useState, useEffect } from 'react';
import { evaluateAllOpportunities, StudentProfile, Opportunity, EligibilityResult } from './lib/eligibility';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { StudentProfileForm } from './components/StudentProfileForm';
import { RadarResults } from './components/RadarResults';
import { AdminPortal } from './components/AdminPortal';
import { auth, robustGoogleSignIn } from './lib/firebase';
import { onAuthStateChanged, signInAnonymously, User as FirebaseUser } from 'firebase/auth';
import { LogIn, User, Sparkles } from 'lucide-react';

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Alex Johnson',
  rollNumber: 'CS2026042',
  branch: 'CSE',
  year: 3,
  cgpa: 8.6,
  state: 'Maharashtra',
  skills: ['Python', 'React', 'Data Structures', 'Java', 'Problem Solving'],
  category: 'General',
  familyIncome: 450000,
};

export default function App() {
  const [view, setView] = useState<'landing' | 'student' | 'admin'>('landing');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(() => {
    // Check localStorage session fallback for instant login
    try {
      const saved = localStorage.getItem('campusradar_logged_in');
      if (saved === 'true') {
        return { uid: 'guest-student-user', email: 'student@campusradar.app', displayName: 'Student User' } as any;
      }
    } catch (e) {}
    return null;
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem('campusradar_student_profile');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return DEFAULT_PROFILE;
  });

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [results, setResults] = useState<EligibilityResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOpportunities = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (Array.isArray(data)) {
        setOpportunities(data);
        const evalResults = evaluateAllOpportunities(profile, data);
        setResults(evalResults);
      } else {
        setError('Invalid data received from server');
      }
    } catch (e: any) {
      setError(e.message || 'Failed to fetch opportunities');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
    const unsub = onAuthStateChanged(auth, user => {
      if (user) setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (opportunities.length > 0) {
      const evalResults = evaluateAllOpportunities(profile, opportunities);
      setResults(evalResults);
    }
  }, [profile, opportunities]);

  const handleProfileSave = () => {
    localStorage.setItem('campusradar_student_profile', JSON.stringify(profile));
    const evalResults = evaluateAllOpportunities(profile, opportunities);
    setResults(evalResults);
  };

  const handleInstantLogin = () => {
    const dummyUser = { uid: 'guest-student-user', email: 'student@campusradar.app', displayName: 'Student User' } as any;
    setCurrentUser(dummyUser);
    localStorage.setItem('campusradar_logged_in', 'true');
  };

  const handleStudentGoogleLogin = async () => {
    try {
      const user = await robustGoogleSignIn();
      setCurrentUser(user);
      localStorage.setItem('campusradar_logged_in', 'true');
    } catch (e) {
      handleInstantLogin();
    }
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      setIsAdminLoggedIn(false);
      localStorage.removeItem('campusradar_logged_in');
    } catch (e) {}
  };

  if (view === 'landing') {
    return (
      <LandingPage
        onLaunchStudent={() => setView('student')}
        onLaunchAdmin={() => setView('admin')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-ground text-ink font-courier text-[13px] leading-[1.8] flex flex-col">
      <Navbar
        view={view}
        setView={setView}
        isAdminLoggedIn={isAdminLoggedIn}
        onAdminLogout={handleAdminLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 space-y-12">
        {view === 'student' ? (
          <div className="space-y-12">
            {!currentUser ? (
              <div className="max-w-md mx-auto my-20 border border-hairline bg-secondary-ground p-8 text-center space-y-6 shadow-xl">
                <div className="w-12 h-12 border border-ink-blue text-ink-blue flex items-center justify-center mx-auto">
                  <User className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-editorial text-2xl text-ink">Student Portal Sign-In</h2>
                  <p className="text-xs text-muted-ink">Sign in instantly to access your personalized opportunity radar.</p>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={handleInstantLogin}
                    className="w-full py-3 border border-ink-blue text-ink-blue bg-ground hover:bg-secondary-ground font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-md"
                  >
                    <Sparkles className="w-4 h-4 text-ink-blue" />
                    <span>Instant Student Login (One-Click)</span>
                  </button>
                  <button
                    onClick={handleStudentGoogleLogin}
                    className="w-full py-2.5 border border-hairline text-secondary-ink hover:text-ink font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In with Google</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-12 animate-fadeIn">
                {/* Header */}
                <div className="border border-hairline p-8 bg-secondary-ground flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-2">
                    <span className="text-xs uppercase tracking-wider text-ink-blue font-bold">// STUDENT RADAR & ELIGIBILITY ENGINE</span>
                    <h1 className="font-editorial text-3xl sm:text-4xl text-ink">
                      Welcome, <span className="text-ink-blue italic">{currentUser.displayName || currentUser.email || 'Student'}</span>
                    </h1>
                    <p className="text-secondary-ink text-xs">
                      Evaluated against real-time scholarships, hackathons, and internships.
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="border border-hairline px-3 py-1 bg-ground text-xs text-muted-ink">
                      Authenticated
                    </div>
                    <button
                      onClick={() => { setCurrentUser(null); localStorage.removeItem('campusradar_logged_in'); }}
                      className="px-3 py-1 border border-rose-500 text-rose-600 hover:bg-rose-500/10 text-xs font-bold transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>

                {/* Profile Form */}
                <StudentProfileForm
                  profile={profile}
                  setProfile={setProfile}
                  onSave={handleProfileSave}
                />

                {/* Radar Results Section */}
                <div className="space-y-6 pt-6 border-t border-hairline">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-editorial text-2xl text-ink">Matched Opportunities</h2>
                      <p className="text-xs text-muted-ink">Sorted by deadline urgency and match status.</p>
                    </div>
                    <div className="border border-hairline px-3 py-1 text-xs text-secondary-ink bg-secondary-ground">
                      {results.length} Tracked
                    </div>
                  </div>

                  <RadarResults
                    opportunities={opportunities}
                    results={results}
                    isLoading={isLoading}
                    error={error}
                    onRefresh={fetchOpportunities}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <AdminPortal
            isAdminLoggedIn={isAdminLoggedIn}
            setIsAdminLoggedIn={setIsAdminLoggedIn}
            onOpportunityPublished={fetchOpportunities}
          />
        )}
      </main>

      <footer className="border-t border-hairline py-6 text-center text-xs text-muted-ink bg-secondary-ground">
        CampusRadar • Editorial Eligibility Engine & Circular Parser
      </footer>
    </div>
  );
};
