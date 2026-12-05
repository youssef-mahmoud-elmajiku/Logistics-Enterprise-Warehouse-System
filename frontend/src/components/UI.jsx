// Shared reusable UI components

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold mb-0.5" style={{ color: '#0A1628', fontFamily: 'Cairo' }}>{title}</h1>
        {subtitle && <p className="text-sm" style={{ color: '#6C727A' }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon, color = '#FDBA12', bg, delay = 0 }) {
  return (
    <div
      className="rounded-2xl p-5 animate-fade-in-up"
      style={{
        background: '#fff',
        border: '1px solid #E2E6EA',
        boxShadow: '0 2px 12px rgba(10,22,40,0.05)',
        animationDelay: `${delay}ms`,
        opacity: 0,
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium" style={{ color: '#6C727A' }}>{label}</span>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
          style={{ background: bg || `${color}18` }}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold" style={{ color: '#0A1628', fontFamily: 'Cairo' }}>{value}</div>
    </div>
  );
}

export function Badge({ status }) {
  const map = {
    available:   { label: 'متاح', bg: '#D1FAE5', color: '#065F46' },
    maintenance: { label: 'صيانة', bg: '#FEF3C7', color: '#92400E' },
    missing:     { label: 'مفقود', bg: '#FEE2E2', color: '#991B1B' },
    pending:     { label: 'قيد المراجعة', bg: '#FEF9C3', color: '#713F12' },
    approved:    { label: 'مقبول', bg: '#D1FAE5', color: '#065F46' },
    rejected:    { label: 'مرفوض', bg: '#FEE2E2', color: '#991B1B' },
    returned:    { label: 'تم الإرجاع', bg: '#DBEAFE', color: '#1E40AF' },
    admin:       { label: 'مسؤول لوجيستكس', bg: 'rgba(10,22,40,0.08)', color: '#0A1628' },
    project_manager: { label: 'مدير مشروع', bg: 'rgba(253,186,18,0.12)', color: '#92400E' },
  };
  const s = map[status] || { label: status, bg: '#f3f4f6', color: '#374151' };
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

export function Btn({ children, onClick, variant = 'primary', type = 'button', disabled, className = '' }) {
  const styles = {
    primary: { background: '#0A1628', color: '#FDBA12', hoverBg: '#14243d' },
    yellow:  { background: '#FDBA12', color: '#0A1628', hoverBg: '#E5A60E' },
    ghost:   { background: 'transparent', color: '#6C727A', hoverBg: 'rgba(0,0,0,0.05)' },
    danger:  { background: 'rgba(239,68,68,0.1)', color: '#EF4444', hoverBg: 'rgba(239,68,68,0.18)' },
    success: { background: 'rgba(30,101,57,0.1)', color: '#1E6539', hoverBg: 'rgba(30,101,57,0.18)' },
  };
  const s = styles[variant] || styles.primary;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
      style={{ background: s.background, color: s.color, border: 'none' }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = s.hoverBg; }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = s.background; }}
    >
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" dir="rtl"
      style={{ background: 'rgba(10,22,40,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl animate-fade-in-up"
        style={{ background: '#fff', border: '1px solid #E2E6EA', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: '#E2E6EA' }}>
          <h3 className="text-base font-bold" style={{ color: '#0A1628', fontFamily: 'Cairo' }}>{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg transition-colors" style={{ color: '#6C727A' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F4F6F8'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function FormField({ label, children, hint }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold mb-1.5" style={{ color: '#0A1628' }}>{label}</label>
      {children}
      {hint && <p className="text-xs mt-1" style={{ color: '#6C727A' }}>{hint}</p>}
    </div>
  );
}

export function Input({ ...props }) {
  return (
    <input
      {...props}
      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
      style={{
        background: '#F4F6F8',
        border: '1.5px solid #E2E6EA',
        color: '#2C2C2C',
        fontFamily: 'Cairo',
        ...props.style,
      }}
      onFocus={e => { e.target.style.borderColor = '#FDBA12'; e.target.style.background = '#fff'; }}
      onBlur={e => { e.target.style.borderColor = '#E2E6EA'; e.target.style.background = '#F4F6F8'; }}
    />
  );
}

export function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all"
      style={{
        background: '#F4F6F8',
        border: '1.5px solid #E2E6EA',
        color: '#2C2C2C',
        fontFamily: 'Cairo',
        ...props.style,
      }}
    >
      {children}
    </select>
  );
}

export function Textarea({ ...props }) {
  return (
    <textarea
      {...props}
      className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all resize-none"
      style={{
        background: '#F4F6F8',
        border: '1.5px solid #E2E6EA',
        color: '#2C2C2C',
        fontFamily: 'Cairo',
        ...props.style,
      }}
      onFocus={e => { e.target.style.borderColor = '#FDBA12'; e.target.style.background = '#fff'; }}
      onBlur={e => { e.target.style.borderColor = '#E2E6EA'; e.target.style.background = '#F4F6F8'; }}
    />
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: '#FDBA12', borderTopColor: 'transparent' }} />
    </div>
  );
}

export function EmptyState({ icon = '📭', message = 'لا توجد بيانات' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <span className="text-5xl">{icon}</span>
      <p className="text-sm font-medium" style={{ color: '#6C727A' }}>{message}</p>
    </div>
  );
}
