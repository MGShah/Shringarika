import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, UserCheck, Store, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MorpankhIcon } from '../components/SacredMotifs';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [storeName, setStoreName] = useState('');
  const [city, setCity] = useState('Vrindavan');
  const [loading, setLoading] = useState(false);

  const redirectByRole = (r: string) => {
    if (r === 'admin') navigate('/admin');
    else if (r === 'seller') navigate('/seller');
    else navigate('/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({
              name,
              email,
              password,
              phone,
              role,
              ...(role === 'seller' ? { storeName, city } : {}),
            });
      showToast(`जय श्री कृष्ण, ${user.name}!`);
      redirectByRole(user.role);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoPass: string) => {
    setLoading(true);
    try {
      const user = await login(demoEmail, demoPass);
      showToast(`Signed in as ${user.name} (${user.role})`);
      redirectByRole(user.role);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#F7F0E4] py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/50 shadow-sacred p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <MorpankhIcon className="w-10 h-10 mx-auto" />
          <h1 className="font-display text-3xl font-bold text-[#702B38]">
            {mode === 'login' ? 'Welcome Back' : 'Join Shringarika'}
          </h1>
          <p className="font-devanagari text-sm text-[#176B68] font-medium">
            जय श्री कृष्ण • हर श्रृंगार में भक्ति
          </p>
        </div>

        {/* Toggle Login/Register */}
        <div className="grid grid-cols-2 rounded-full bg-[#F7F0E4] p-1 border border-[#C49A50]/35">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-full text-sm font-semibold transition ${
              mode === 'login' ? 'bg-[#702B38] text-[#F7F0E4]' : 'text-[#493326]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-full text-sm font-semibold transition ${
              mode === 'register' ? 'bg-[#702B38] text-[#F7F0E4]' : 'text-[#493326]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    role === 'buyer'
                      ? 'bg-[#176B68] text-[#F7F0E4] border-[#176B68]'
                      : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40'
                  }`}
                >
                  Devotee / Buyer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    role === 'seller'
                      ? 'bg-[#176B68] text-[#F7F0E4] border-[#176B68]'
                      : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40'
                  }`}
                >
                  Artisan / Seller
                </button>
              </div>
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <input
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              {role === 'seller' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Atelier / Store Name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  />
                  <input
                    required
                    placeholder="City (e.g. Vrindavan)"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  />
                </div>
              )}
            </>
          )}

          <input
            required
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm hover:bg-[#521D27] transition shadow-sm"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Quick Demo Role Access */}
        <div className="pt-4 border-t border-[#C49A50]/30 space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-center font-semibold text-[#735847] flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#C49A50]" /> Quick Demo Role Sign-In
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('devotee@shringarika.in', 'Radhe@123')}
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 hover:border-[#702B38] text-[11px] font-semibold text-[#493326]"
            >
              <UserCheck className="w-4 h-4 text-[#176B68]" />
              Buyer
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('artisan@shringarika.in', 'Kanha@123')}
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 hover:border-[#702B38] text-[11px] font-semibold text-[#493326]"
            >
              <Store className="w-4 h-4 text-[#C49A50]" />
              Seller
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('admin@shringarika.in', 'Vrindavan@123')}
              className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/40 hover:border-[#702B38] text-[11px] font-semibold text-[#493326]"
            >
              <Shield className="w-4 h-4 text-[#702B38]" />
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

