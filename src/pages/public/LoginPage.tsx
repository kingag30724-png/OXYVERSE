import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import { BrandLogo, OxyChemBadge } from '../../components/BrandLogo';
import { Button } from '../../components/ui/Primitives';
import { useApp } from '../../store';

export const LoginPage: React.FC = () => {
  const { login, loginDemo, playClick, pushToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [studentId, setStudentId] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const targetHash = location.hash || '#cockpit';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(studentId, pin);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      playClick('warn');
      return;
    }
    playClick('success');
    pushToast('Welcome back to OXYVERSE Vault!', 'success');
    navigate(`/dashboard${targetHash}`);
  };

  const handleDemo = () => {
    loginDemo();
    playClick('success');
    pushToast('Signed in with Demo Scholar (OXY1001).', 'success');
    navigate(`/dashboard${targetHash}`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-bg text-text p-4">
      <div className="mx-auto w-full max-w-md space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text">
          <ArrowLeft className="w-4 h-4" /> Home
        </Link>

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-[var(--card-shadow)] space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo size="lg" showTagline={false} />
            </div>
            <p className="text-xs font-semibold tracking-widest uppercase text-gold">Student Access Vault</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text mb-1.5">Student ID</label>
              <input
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. OXY1001 or phone number"
                className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1.5">Vault PIN / Password</label>
              <div className="relative">
                <input
                  required
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter your secure PIN"
                  className="w-full rounded-xl border border-border-input bg-bg pl-3.5 pr-10 py-2.5 text-sm text-text placeholder:text-text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label="Show or Hide Password"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs font-medium text-danger">{error}</p>}

            <Button type="submit" variant="gold" size="lg" className="w-full">
              Enter Vault <LogIn className="w-4 h-4" />
            </Button>

            <Button type="button" variant="secondary" size="md" className="w-full" onClick={handleDemo}>
              <Sparkles className="w-4 h-4 text-gold" /> Try Instant Demo (OXY1001 / 1234)
            </Button>
          </form>

          <div className="text-center text-xs text-text-muted space-y-1.5">
            <p>
              Need free Madhyamik access?{' '}
              <Link to="/free-madhyamik" className="font-bold text-success hover:underline">
                Join Free Instantly →
              </Link>
            </p>
            <p>
              Mentorship batches:{' '}
              <Link to="/apply" className="font-semibold text-accent-hover hover:underline">
                Apply to join Academy
              </Link>
            </p>
            <div className="flex justify-center pt-3 border-t border-border/60">
              <OxyChemBadge size="xs" label="OXYCHEM" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
