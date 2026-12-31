import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BrandLogo, OxyChemBadge } from '../../components/BrandLogo';
import { Badge, Button } from '../../components/ui/Primitives';
import { useApp } from '../../store';
import { TEST_PAPERS } from '../../data/seed';

export const FreeSignupPage: React.FC = () => {
  const { registerFreeStudent, pushToast, playClick } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const featured = TEST_PAPERS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[0-9+\s-]{8,15}$/.test(phone.trim())) return setError('Please enter a valid mobile number.');
    if (!/^\d{4,6}$/.test(pin.trim())) return setError('Choose a 4–6 digit numeric Vault PIN.');
    const user = registerFreeStudent(name, phone, pin);
    playClick('success');
    setCreatedId(user.id);
    pushToast(`Welcome to OXYVERSE! Your Student ID is ${user.id}`, 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text p-4 sm:p-6">
      <div className="mx-auto w-full max-w-md flex-1 flex flex-col justify-center">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text mb-4">
          <ArrowLeft className="w-4 h-4" /> Home
        </Link>

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-7 shadow-[var(--card-shadow)] space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo size="lg" showTagline={false} />
            </div>
            <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#818cf8] to-accent-hover">
              MADHYAMIK 2027 FREE
            </h1>
            <p className="text-xs text-text-muted">Instant Student Vault &amp; Reality-Check Test</p>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              <Badge tone="gold">100% Free</Badge>
              <Badge tone="gold">বাংলা + English</Badge>
              <Badge tone="success">Instant Solutions</Badge>
            </div>
          </div>

          {createdId ? (
            <div className="rounded-2xl border border-success/40 bg-[var(--success-soft)] p-5 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
              <h2 className="text-lg font-extrabold text-text">Your Vault Pass is Ready!</h2>
              <div className="rounded-xl border border-border bg-bg p-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Student ID</div>
                <div className="text-2xl font-mono font-extrabold text-gold mt-0.5">{createdId}</div>
              </div>
              <p className="text-xs text-text-muted">Save your Student ID &amp; PIN to log in anytime on this device.</p>
              <Button variant="gold" size="lg" className="w-full" onClick={() => navigate('/dashboard#tests')}>
                Open Live Tests Now <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-accent/30 bg-[var(--accent-soft)] p-3.5 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gold">Live Test Inside</div>
                <div className="text-sm font-bold text-text">{featured.title}</div>
                <div className="text-xs text-text-muted">
                  {featured.durationMin} Mins · {featured.questions.length} Questions · Diagrams &amp; Full Solutions
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g., Ayan Mondal"
                    className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text mb-1">WhatsApp / Mobile Number</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="E.g., 9876543210"
                    className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text mb-1">Create 4–6 Digit Vault PIN</label>
                  <input
                    required
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="Choose 4–6 digits (e.g. 1234)"
                    className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                  />
                </div>
                {error && <p className="text-xs font-medium text-danger">{error}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#059669] hover:bg-[#10b981] py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-2"
                >
                  Unlock Free Batch &amp; Open Tests <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          <div className="pt-2 text-center text-xs text-text-muted space-y-1.5">
            <p>
              Already have a Student ID?{' '}
              <Link to="/login" className="font-semibold text-accent-hover hover:underline">
                Login to Vault
              </Link>
            </p>
            <p>
              Have a doubt or suggestion?{' '}
              <Link to="/doubts" className="font-semibold text-success hover:underline">
                Anonymous Doubt Box →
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
