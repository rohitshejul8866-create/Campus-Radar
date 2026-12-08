import React, { useEffect, useState } from 'react';
import { Radar, Shield, User, LogIn, LogOut } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface NavbarProps {
  view: 'landing' | 'student' | 'admin';
  setView: (view: 'landing' | 'student' | 'admin') => void;
  isAdminLoggedIn: boolean;
  onAdminLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ view, setView, isAdminLoggedIn, onAdminLogout }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      console.error('Google Auth error:', e);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {}
  };

  return (
    <header className="h-[58px] border-b border-hairline bg-ground sticky top-0 z-50 px-6 flex items-center justify-between">
      <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setView('landing')}>
        <span className="font-editorial text-lg font-bold tracking-tight text-ink flex items-center space-x-2">
          <Radar className="w-5 h-5 text-ink-blue animate-spin-slow" />
          <span>Campus<span className="text-ink-blue italic">Radar</span></span>
        </span>
        <span className="text-[11px] text-muted-ink hidden sm:inline-block border-l border-hairline pl-4">
          [FIREBASE_LIVE_SYNC]
        </span>
      </div>

      <div className="flex items-center space-x-3">
        <div className="bg-secondary-ground p-1 border border-hairline flex items-center">
          <button
            onClick={() => setView('landing')}
            className={`px-3 py-1 text-xs font-bold transition-all ${
              view === 'landing'
                ? 'border border-ink-blue text-ink-blue bg-ground'
                : 'text-secondary-ink hover:text-ink'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setView('student')}
            className={`px-3 py-1 text-xs font-bold transition-all ${
              view === 'student'
                ? 'border border-ink-blue text-ink-blue bg-ground'
                : 'text-secondary-ink hover:text-ink'
            }`}
          >
            Student Radar
          </button>
          <button
            onClick={() => setView('admin')}
            className={`px-3 py-1 text-xs font-bold transition-all ${
              view === 'admin'
                ? 'border border-ink text-ink bg-ground'
                : 'text-secondary-ink hover:text-ink'
            }`}
          >
            Admin Office
          </button>
        </div>

        {currentUser ? (
          <div className="hidden md:flex items-center space-x-2 text-xs border border-hairline px-3 py-1 bg-secondary-ground">
            <span className="text-ink font-bold">{currentUser.displayName || currentUser.email}</span>
            <button onClick={handleGoogleLogout} className="text-rose-600 hover:underline">Logout</button>
          </div>
        ) : (
          <button
            onClick={handleGoogleLogin}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1 border border-ink-blue text-ink-blue hover:bg-secondary-ground text-xs font-bold transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Google Sign-In</span>
          </button>
        )}

        {view === 'admin' && isAdminLoggedIn && (
          <button
            onClick={onAdminLogout}
            className="px-3 py-1 text-xs border border-rose-500 text-rose-600 hover:bg-rose-500/10 font-bold transition-colors"
          >
            Admin Logout
          </button>
        )}
      </div>
    </header>
  );
};
