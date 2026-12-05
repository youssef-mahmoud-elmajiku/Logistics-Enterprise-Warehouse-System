import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(username, password);
      navigate(user.role === 'admin' ? '/dashboard' : '/inventory');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-stretch" dir="rtl">
      {/* Left panel — branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 50%, #0A1628 100%)' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10"
          style={{ background: '#FDBA12' }} />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full opacity-10"
          style={{ background: '#1E6539' }} />
        <div className="absolute top-1/3 left-1/4 w-48 h-48 rounded-full opacity-5"
          style={{ background: '#FDBA12' }} />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: '#FDBA12' }}>
              <Package size={20} color="#0A1628" strokeWidth={2.5} />
            </div>
            <span className="text-white font-bold text-xl tracking-wide" style={{ fontFamily: 'Plus Jakarta Sans' }}>
              Enactus <span style={{ color: '#FDBA12' }}>HTI</span>
            </span>
          </div>
          <div className="w-8 h-0.5 mt-3" style={{ background: '#FDBA12' }} />
        </div>

        {/* Center text */}
        <div className="relative z-10">
          <h1 className="text-white font-bold text-4xl leading-tight mb-4"
            style={{ fontFamily: 'Cairo' }}>
            نظام إدارة<br />
            <span style={{ color: '#FDBA12' }}>اللوجيستكس</span><br />
            الموحد
          </h1>
          <p className="text-blue-200 text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
            إدارة العهدة والمخزون بشكل رقمي متكامل. لا ورق، لا أخطاء، لا فقدان للموارد.
          </p>

          {/* Feature pills */}
          <div className="flex flex-col gap-3 mt-8">
            {[
              { label: 'مخزون لحظي', icon: '📦' },
              { label: 'موافقات سريعة', icon: '✅' },
              { label: 'تتبع كامل', icon: '📊' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3 animate-slide-in"
                style={{ animationDelay: `${i * 100 + 300}ms`, opacity: 0 }}>
                <span className="text-lg">{f.icon}</span>
                <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
          © 2025 Enactus HTI • Logistics System
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8" style={{ background: '#F4F6F8' }}>
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: '#FDBA12' }}>
              <Package size={20} color="#0A1628" />
            </div>
            <span className="font-bold text-xl" style={{ color: '#0A1628' }}>Enactus Logistics</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-1" style={{ color: '#0A1628', fontFamily: 'Cairo' }}>
              أهلاً بك 👋
            </h2>
            <p className="text-sm" style={{ color: '#6C727A' }}>سجّل دخولك للوصول إلى لوحة التحكم</p>
          </div>

          <div className="rounded-2xl p-8 shadow-sm" style={{ background: '#fff', border: '1px solid #E2E6EA' }}>
            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl text-sm font-medium"
                style={{ background: 'rgba(239,68,68,0.08)', color: '#dc2626', border: '1px solid rgba(239,68,68,0.2)' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#0A1628' }}>
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: '#F4F6F8',
                    border: '1.5px solid #E2E6EA',
                    color: '#2C2C2C',
                    fontFamily: 'Cairo',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#FDBA12'; e.target.style.background = '#fff'; }}
                  onBlur={e => { e.target.style.borderColor = '#E2E6EA'; e.target.style.background = '#F4F6F8'; }}
                  placeholder="أدخل اسم المستخدم"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#0A1628' }}>
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all pr-4 pl-12"
                    style={{
                      background: '#F4F6F8',
                      border: '1.5px solid #E2E6EA',
                      color: '#2C2C2C',
                      fontFamily: 'Cairo',
                    }}
                    onFocus={e => { e.target.style.borderColor = '#FDBA12'; e.target.style.background = '#fff'; }}
                    onBlur={e => { e.target.style.borderColor = '#E2E6EA'; e.target.style.background = '#F4F6F8'; }}
                    placeholder="أدخل كلمة المرور"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#6C727A' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all duration-200"
                style={{
                  background: loading ? '#E2E6EA' : '#0A1628',
                  color: loading ? '#6C727A' : '#FDBA12',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.5px',
                  boxShadow: loading ? 'none' : '0 4px 14px rgba(10,22,40,0.25)',
                }}
                onMouseEnter={e => { if (!loading) e.target.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    جارٍ التسجيل...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    تسجيل الدخول <ArrowLeft size={16} />
                  </span>
                )}
              </button>
            </form>
          </div>

          {/* Hint */}
          <div className="mt-5 p-4 rounded-xl text-xs text-center" style={{ background: 'rgba(253,186,18,0.08)', color: '#6C727A', border: '1px dashed #FDBA12' }}>
            <span className="font-semibold" style={{ color: '#0A1628' }}>أدمن:</span> admin / admin123 &nbsp;|&nbsp;
            <span className="font-semibold" style={{ color: '#0A1628' }}>PM:</span> pm1 / pm123
          </div>
        </div>
      </div>
    </div>
  );
}
