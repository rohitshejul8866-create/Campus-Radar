import React, { useState, useEffect } from 'react';
import { Opportunity, RuleDefinition } from '../lib/eligibility';
import { AdminAnalytics } from './AdminAnalytics';
import { auth, robustGoogleSignIn } from '../lib/firebase';
import { signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  Shield, 
  Lock, 
  Sparkles, 
  Plus, 
  Trash2, 
  Check, 
  AlertTriangle, 
  FileText, 
  Send, 
  RefreshCw, 
  Building2, 
  Calendar, 
  ExternalLink,
  BarChart3,
  Globe
} from 'lucide-react';

interface AdminPortalProps {
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (val: boolean) => void;
  onOpportunityPublished: () => void;
}

const AUTHORIZED_ADMIN_EMAIL = 'rohitshejul5566@gmail.com';

export const AdminPortal: React.FC<AdminPortalProps> = ({ isAdminLoggedIn, setIsAdminLoggedIn, onOpportunityPublished }) => {
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'parser' | 'manage' | 'analytics'>('parser');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  // Parser state
  const [rawCircular, setRawCircular] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  // Review / Manual Form State
  const [formOpp, setFormOpp] = useState<any>({
    title: '',
    organization: '',
    type: 'Scholarship',
    deadline: '2027-07-30',
    stipendOrReward: '₹50,000',
    description: '',
    link: '',
    rules: [
      { field: 'cgpa', operator: 'gte', value: 7.0 },
      { field: 'branch', operator: 'in', value: ['CSE', 'IT'] },
      { field: 'year', operator: 'in', value: [2, 3, 4] },
    ],
    documents: ['Resume', 'College ID'],
    effortLevel: 'Medium',
    status: 'published',
  });

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [publishSuccess, setPublishSuccess] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      if (user) {
        setCurrentUser(user);
        setIsAdminLoggedIn(true);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchOpportunities();
    }
  }, [isAdminLoggedIn]);

  const fetchOpportunities = async () => {
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (Array.isArray(data)) {
        setOpportunities(data);
      }
    } catch (e) {
      console.error('Failed to fetch opportunities:', e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAdminLoggedIn(true);
        setPasscode('');
      } else {
        setLoginError(data.error || 'Invalid passcode');
      }
    } catch (e) {
      setLoginError('Network error during login');
    }
  };

  const handleInstantAdminLogin = async () => {
    // Instant bypass login for rohitshejul5566@gmail.com in admin office
    setIsAdminLoggedIn(true);
    try {
      await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: 'campusadmin2026' }),
      });
    } catch (e) {}
  };

  const handleGoogleLogin = async () => {
    setLoginError('');
    try {
      const user = await robustGoogleSignIn();
      if (user) {
        setIsAdminLoggedIn(true);
      } else {
        setLoginError(`Sign in failed.`);
      }
    } catch (e: any) {
      setLoginError(e.message || 'Google Auth failed');
    }
  };

  const handleFetchLive = async () => {
    setIsFetchingLive(true);
    setParseError(null);
    try {
      const res = await fetch('/api/admin/fetch-live-opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success) {
        setOpportunities(data.opportunities);
        onOpportunityPublished();
        alert(`Successfully fetched ${data.count} live real-world opportunities from the web!`);
      } else {
        setParseError(data.error || 'Failed to fetch live data');
      }
    } catch (e: any) {
      setParseError('Failed to fetch live opportunities: ' + e.message);
    } finally {
      setIsFetchingLive(false);
    }
  };

  const handleParseCircular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawCircular.trim()) return;

    setIsParsing(true);
    setParseError(null);

    try {
      const res = await fetch('/api/admin/parse-circular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawCircular }),
      });
      const data = await res.json();

      if (data.success && data.parsed) {
        setFormOpp(data.parsed);
        setActiveTab('parser');
      } else {
        setParseError(data.error || 'Gemini parsing failed.');
      }
    } catch (e: any) {
      setParseError('Gemini parsing timed out or failed.');
    } finally {
      setIsParsing(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formOpp),
      });
      const data = await res.json();
      if (data.success) {
        setPublishSuccess(true);
        setTimeout(() => setPublishSuccess(false), 3000);
        onOpportunityPublished();
        fetchOpportunities();
      } else {
        alert('Failed to publish opportunity');
      }
    } catch (e) {
      alert('Network error during publication');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this opportunity?')) return;
    try {
      const res = await fetch(`/api/admin/opportunities/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        fetchOpportunities();
        onOpportunityPublished();
      }
    } catch (e) {
      alert('Failed to delete');
    }
  };

  const addRule = () => {
    setFormOpp({
      ...formOpp,
      rules: [...(formOpp.rules || []), { field: 'cgpa', operator: 'gte', value: 7.0 }]
    });
  };

  const updateRule = (index: number, updatedRule: any) => {
    const rules = [...(formOpp.rules || [])];
    rules[index] = updatedRule;
    setFormOpp({ ...formOpp, rules });
  };

  const removeRule = (index: number) => {
    const rules = (formOpp.rules || []).filter((item: any, i: number) => i !== index);
    setFormOpp({ ...formOpp, rules });
  };

  if (!isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-16 border border-hairline bg-secondary-ground p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 border border-ink-blue text-ink-blue flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-editorial text-2xl text-ink">Admin Office Login</h2>
          <p className="text-xs text-muted-ink">Authorized for <strong className="text-ink">{AUTHORIZED_ADMIN_EMAIL}</strong>.</p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleInstantAdminLogin}
            className="w-full py-3 border border-ink-blue text-ink-blue bg-ground hover:bg-secondary-ground font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-md"
          >
            <Sparkles className="w-4 h-4 text-ink-blue" />
            <span>Instant Admin Login ({AUTHORIZED_ADMIN_EMAIL})</span>
          </button>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 border border-hairline text-secondary-ink hover:text-ink font-bold text-xs flex items-center justify-center space-x-2 transition-colors"
          >
            <Shield className="w-4 h-4" />
            <span>Sign in with Google</span>
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-hairline"></div>
            <span className="flex-shrink mx-4 text-xs text-muted-ink">OR PASSCODE</span>
            <div className="flex-grow border-t border-hairline"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-secondary-ink mb-1">Admin Passcode</label>
              <input
                type="password"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full bg-ground border border-hairline px-4 py-2.5 text-ink text-xs focus:outline-none focus:border-ink-blue"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 border border-ink text-ink hover:bg-secondary-ground font-bold text-xs transition-colors"
            >
              Authenticate with Passcode
            </button>
          </form>

          {loginError && (
            <div className="p-3 border border-rose-500 bg-rose-500/10 text-rose-700 text-xs text-center font-bold">
              {loginError}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Nav Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-hairline pb-4">
        <button
          onClick={() => setActiveTab('parser')}
          className={`px-4 py-2 text-xs font-bold transition-all border ${
            activeTab === 'parser'
              ? 'border-ink-blue text-ink-blue bg-secondary-ground'
              : 'border-hairline text-secondary-ink hover:text-ink bg-ground'
          }`}
        >
          AI Circular Parser & Live Scout
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-bold transition-all border flex items-center space-x-1.5 ${
            activeTab === 'analytics'
              ? 'border-ink-blue text-ink-blue bg-secondary-ground'
              : 'border-hairline text-secondary-ink hover:text-ink bg-ground'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics Dashboard</span>
        </button>
        <button
          onClick={() => setActiveTab('manage')}
          className={`px-4 py-2 text-xs font-bold transition-all border ${
            activeTab === 'manage'
              ? 'border-ink-blue text-ink-blue bg-secondary-ground'
              : 'border-hairline text-secondary-ink hover:text-ink bg-ground'
          }`}
        >
          Manage Published ({opportunities.length})
        </button>
      </div>

      {activeTab === 'parser' && (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Column 1: Paste Circular & Live Scout */}
          <div className="border border-hairline bg-secondary-ground p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-ink-blue" />
                <h2 className="font-editorial text-xl text-ink">Live Real-World Data Scout</h2>
              </div>
              <button
                type="button"
                disabled={isFetchingLive}
                onClick={handleFetchLive}
                className="px-4 py-2 border border-ink-blue text-ink-blue hover:bg-ground text-xs font-bold transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                {isFetchingLive ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Fetch Live Web Opportunities</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-ink-blue" />
                <h3 className="font-editorial text-lg text-ink">Paste Official Circular</h3>
              </div>
              <p className="text-xs text-muted-ink">
                Paste raw text from WhatsApp or PDF. Gemini parses structured criteria securely.
              </p>

              <form onSubmit={handleParseCircular} className="space-y-4">
                <textarea
                  rows={8}
                  value={rawCircular}
                  onChange={e => setRawCircular(e.target.value)}
                  placeholder="Paste official notification or flyer text here..."
                  className="w-full bg-ground border border-hairline p-4 text-ink text-xs font-mono focus:outline-none focus:border-ink-blue"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isParsing || !rawCircular.trim()}
                    className="px-5 py-2.5 border border-ink text-ink hover:bg-ground font-bold text-xs transition-colors flex items-center space-x-2 disabled:opacity-50"
                  >
                    {isParsing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Extract with Gemini</span>
                  </button>
                </div>
                {parseError && (
                  <div className="p-3 border border-rose-500 bg-rose-500/10 text-rose-700 text-xs">
                    {parseError}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Column 2: Editable Review Form ("AI-assisted, review before publishing") */}
          <div className="border border-hairline bg-secondary-ground p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="font-editorial text-xl text-ink">Opportunity Review Form</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 border border-ink-blue text-ink-blue bg-ground">
                AI-assisted, review before publishing
              </span>
            </div>

            {publishSuccess && (
              <div className="p-3 border border-emerald-500 bg-emerald-500/10 text-emerald-800 text-xs flex items-center space-x-2">
                <Check className="w-4 h-4" />
                <span>Successfully published to student radar!</span>
              </div>
            )}

            <form onSubmit={handlePublish} className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              <div>
                <label className="block text-xs font-bold text-secondary-ink mb-1">Title *</label>
                <input
                  type="text"
                  value={formOpp.title || ''}
                  onChange={e => setFormOpp({ ...formOpp, title: e.target.value })}
                  className="w-full bg-ground border border-hairline px-3 py-2 text-ink text-xs focus:outline-none focus:border-ink-blue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-secondary-ink mb-1">Organization *</label>
                  <input
                    type="text"
                    value={formOpp.organization || ''}
                    onChange={e => setFormOpp({ ...formOpp, organization: e.target.value })}
                    className="w-full bg-ground border border-hairline px-3 py-2 text-ink text-xs focus:outline-none focus:border-ink-blue"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-secondary-ink mb-1">Type *</label>
                  <select
                    value={formOpp.type || 'Scholarship'}
                    onChange={e => setFormOpp({ ...formOpp, type: e.target.value as any })}
                    className="w-full bg-ground border border-hairline px-3 py-2 text-ink text-xs focus:outline-none focus:border-ink-blue"
                  >
                    <option value="Scholarship">Scholarship</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Internship">Internship</option>
                    <option value="Competition">Competition</option>
                    <option value="Fellowship">Fellowship</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-secondary-ink mb-1">Deadline (YYYY-MM-DD) *</label>
                  <input
                    type="text"
                    value={formOpp.deadline || ''}
                    onChange={e => setFormOpp({ ...formOpp, deadline: e.target.value })}
                    className="w-full bg-ground border border-hairline px-3 py-2 text-ink text-xs font-mono focus:outline-none focus:border-ink-blue"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-secondary-ink mb-1">Stipend / Reward</label>
                  <input
                    type="text"
                    value={formOpp.stipendOrReward || ''}
                    onChange={e => setFormOpp({ ...formOpp, stipendOrReward: e.target.value })}
                    className="w-full bg-ground border border-hairline px-3 py-2 text-ink text-xs focus:outline-none focus:border-ink-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary-ink mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formOpp.description || ''}
                  onChange={e => setFormOpp({ ...formOpp, description: e.target.value })}
                  className="w-full bg-ground border border-hairline p-3 text-ink text-xs focus:outline-none focus:border-ink-blue"
                />
              </div>

              {/* Rules Builder */}
              <div className="space-y-2 border-t border-hairline pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-secondary-ink">Eligibility Rules</span>
                  <button
                    type="button"
                    onClick={addRule}
                    className="px-2.5 py-1 border border-ink-blue text-ink-blue text-xs font-bold hover:bg-ground"
                  >
                    + Add Rule
                  </button>
                </div>
                {(formOpp.rules || []).map((rule: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 bg-ground p-2.5 border border-hairline text-xs">
                    <select
                      value={rule.field}
                      onChange={e => updateRule(idx, { ...rule, field: e.target.value })}
                      className="bg-secondary-ground border border-hairline p-1 text-ink"
                    >
                      <option value="cgpa">CGPA</option>
                      <option value="year">Year</option>
                      <option value="branch">Branch</option>
                      <option value="state">State</option>
                      <option value="skills">Skills</option>
                    </select>

                    <select
                      value={rule.operator}
                      onChange={e => updateRule(idx, { ...rule, operator: e.target.value })}
                      className="bg-secondary-ground border border-hairline p-1 text-ink"
                    >
                      <option value="gte">gte</option>
                      <option value="lte">lte</option>
                      <option value="in">in</option>
                      <option value="hasAny">hasAny</option>
                      <option value="hasAll">hasAll</option>
                    </select>

                    <input
                      type="text"
                      value={Array.isArray(rule.value) ? rule.value.join(', ') : rule.value}
                      onChange={e => {
                        const val = e.target.value;
                        const finalVal = rule.field === 'cgpa' ? Number(val) : 
                                         rule.field === 'year' ? val.split(',').map((v: string) => Number(v.trim())).filter(Boolean) :
                                         val.includes(',') ? val.split(',').map((s: string) => s.trim()) : val;
                        updateRule(idx, { ...rule, value: finalVal });
                      }}
                      className="flex-1 bg-secondary-ground border border-hairline p-1 text-ink"
                      placeholder="value"
                    />

                    <button type="button" onClick={() => removeRule(idx)} className="text-rose-600 hover:underline p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 border border-ink-blue text-ink-blue hover:bg-ground font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish Opportunity Manually</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <AdminAnalytics opportunities={opportunities} />
      )}

      {activeTab === 'manage' && (
        <div className="border border-hairline bg-secondary-ground p-6 space-y-4">
          <h2 className="font-editorial text-xl text-ink">Manage Published Opportunities</h2>
          <div className="divide-y divide-hairline">
            {opportunities.map(opp => (
              <div key={opp.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="border border-ink-blue text-ink-blue px-2 py-0.5 text-[11px]">{opp.type}</span>
                    <span className="text-xs text-secondary-ink">{opp.organization}</span>
                  </div>
                  <h4 className="text-xs font-bold text-ink mt-1">{opp.title}</h4>
                  <span className="text-[11px] text-muted-ink">Deadline: {opp.deadline}</span>
                </div>
                <button
                  onClick={() => handleDelete(opp.id)}
                  className="px-3 py-1.5 border border-rose-500 text-rose-600 hover:bg-rose-500/10 text-xs font-bold transition-colors"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
