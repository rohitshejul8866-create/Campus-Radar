import React, { useState } from 'react';
import { StudentProfile } from '../lib/eligibility';
import { User, Sparkles, Check, Plus, X, Award, ShieldAlert, AlertCircle } from 'lucide-react';

interface StudentProfileFormProps {
  profile: StudentProfile;
  setProfile: (profile: StudentProfile) => void;
  onSave: () => void;
}

const SAMPLE_PROFILES: Record<string, { title: string; desc: string; profile: StudentProfile }> = {
  eligible: {
    title: 'High Achiever (Eligible)',
    desc: 'CGPA 8.6, CSE Year 3, Maharashtra. Matches top scholarships and tech internships.',
    profile: {
      name: 'Alex Johnson',
      rollNumber: 'CS2026042',
      branch: 'CSE',
      year: 3,
      cgpa: 8.6,
      state: 'Maharashtra',
      skills: ['Python', 'React', 'Data Structures', 'Java', 'Problem Solving'],
      category: 'General',
      familyIncome: 450000,
    }
  },
  almost: {
    title: 'Almost There (Almost Eligible)',
    desc: 'CGPA 7.2 (near 7.5 cutoff), CSE Year 3, Maharashtra. Shows fix suggestions.',
    profile: {
      name: 'Priya Sharma',
      rollNumber: 'CS2026108',
      branch: 'CSE',
      year: 3,
      cgpa: 7.2,
      state: 'Maharashtra',
      skills: ['Python', 'React'],
      category: 'OBC',
      familyIncome: 350000,
    }
  },
  notEligible: {
    title: 'Mismatched Profile (Not Eligible)',
    desc: 'CGPA 5.8, Civil Year 1, Kerala. Triggers mismatch checks.',
    profile: {
      name: 'Rahul Menon',
      rollNumber: 'CE2026019',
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

const BRANCHES = ['CSE', 'IT', 'ECE', 'AI/ML', 'Electrical', 'Mechanical', 'Civil', 'Data Science', 'All'];
const STATES = ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'Telangana', 'Kerala', 'Gujarat', 'West Bengal', 'All'];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'];

export const StudentProfileForm: React.FC<StudentProfileFormProps> = ({ profile, setProfile, onSave }) => {
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState(false);

  const validateAndSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (profile.cgpa < 0 || profile.cgpa > 10 || isNaN(profile.cgpa)) {
      newErrors.cgpa = 'CGPA must be between 0.0 and 10.0';
    }
    if (profile.year < 1 || profile.year > 4 || isNaN(profile.year)) {
      newErrors.year = 'Year must be between 1 and 4';
    }
    if (!profile.branch) {
      newErrors.branch = 'Branch is required';
    }
    if (!profile.state) {
      newErrors.state = 'State is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSave();
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const loadSample = (key: string) => {
    const sample = SAMPLE_PROFILES[key];
    if (sample) {
      setProfile(sample.profile);
      setErrors({});
      localStorage.setItem('campusradar_student_profile', JSON.stringify(sample.profile));
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 2500);
    }
  };

  const addSkill = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!skillInput.trim()) return;
    const trimmed = skillInput.trim();
    if (!profile.skills.includes(trimmed)) {
      const updated = { ...profile, skills: [...profile.skills, trimmed] };
      setProfile(updated);
      localStorage.setItem('campusradar_student_profile', JSON.stringify(updated));
    }
    setSkillInput('');
  };

  const removeSkill = (skillToRemove: string) => {
    const updated = { ...profile, skills: profile.skills.filter(s => s !== skillToRemove) };
    setProfile(updated);
    localStorage.setItem('campusradar_student_profile', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6">
      {/* Sample Profile Quick Switchers */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>One-Click Sample Profiles (Test Engine States)</span>
          </h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {Object.entries(SAMPLE_PROFILES).map(([key, sample]) => (
            <button
              key={key}
              type="button"
              onClick={() => loadSample(key)}
              className="text-left p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900/80 transition-all group"
            >
              <div className="font-semibold text-sm text-slate-200 group-hover:text-blue-400 flex items-center justify-between">
                <span>{sample.title}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">Load</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{sample.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <User className="w-5 h-5 text-blue-400" />
              <span>Student Profile & Eligibility Parameters</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Stored securely in your browser's <code className="text-blue-400">localStorage</code>. Optional fields are never transmitted.
            </p>
          </div>
          {successMsg && (
            <div className="flex items-center space-x-1.5 text-xs font-semibold px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg animate-pulse">
              <Check className="w-4 h-4" />
              <span>Profile Saved & Radar Updated!</span>
            </div>
          )}
        </div>

        <form onSubmit={validateAndSave} className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Student Name</label>
              <input
                type="text"
                value={profile.name || ''}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                placeholder="e.g. Alex Johnson"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Roll Number */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Roll / Student ID</label>
              <input
                type="text"
                value={profile.rollNumber || ''}
                onChange={e => setProfile({ ...profile, rollNumber: e.target.value })}
                placeholder="e.g. CS2026042"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Branch */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Branch / Department *</label>
              <select
                value={profile.branch}
                onChange={e => setProfile({ ...profile, branch: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              >
                {BRANCHES.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              {errors.branch && <p className="text-xs text-rose-400 mt-1">{errors.branch}</p>}
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Academic Year (1 to 4) *</label>
              <select
                value={profile.year}
                onChange={e => setProfile({ ...profile, year: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year</option>
              </select>
              {errors.year && <p className="text-xs text-rose-400 mt-1">{errors.year}</p>}
            </div>

            {/* CGPA */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">CGPA (0.0 to 10.0) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                value={profile.cgpa}
                onChange={e => setProfile({ ...profile, cgpa: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              />
              {errors.cgpa && <p className="text-xs text-rose-400 mt-1">{errors.cgpa}</p>}
            </div>

            {/* State */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Domicile State *</label>
              <select
                value={profile.state}
                onChange={e => setProfile({ ...profile, state: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              >
                {STATES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.state && <p className="text-xs text-rose-400 mt-1">{errors.state}</p>}
            </div>
          </div>

          {/* Skills Tag Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Technical Skills & Tools</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                placeholder="Type a skill and press Add (e.g. Python, React, Machine Learning)"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => addSkill()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-colors flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {profile.skills.map(skill => (
                <span
                  key={skill}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20 text-xs font-medium"
                >
                  <span>{skill}</span>
                  <button type="button" onClick={() => removeSkill(skill)} className="hover:text-rose-400">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {profile.skills.length === 0 && (
                <span className="text-xs text-slate-500 italic">No skills added yet. Add skills to match hackathons and fellowships.</span>
              )}
            </div>
          </div>

          {/* Optional Fields (Clearly marked optional and never sent to server) */}
          <div className="border-t border-slate-800 pt-6 space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Optional & Local Only
              </span>
              <p className="text-xs text-slate-400">These fields are stored exclusively in your browser and never sent to the backend.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Category / Reservation <span className="text-xs text-slate-500">(Optional)</span>
                </label>
                <select
                  value={profile.category || 'General'}
                  onChange={e => setProfile({ ...profile, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Family Annual Income in ₹ <span className="text-xs text-slate-500">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="50000"
                  min="0"
                  value={profile.familyIncome || ''}
                  onChange={e => setProfile({ ...profile, familyIncome: parseInt(e.target.value) || 0 })}
                  placeholder="e.g. 500000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all"
            >
              Update Radar & Check Eligibility
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
