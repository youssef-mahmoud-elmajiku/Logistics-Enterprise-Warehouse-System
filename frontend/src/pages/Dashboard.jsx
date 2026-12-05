import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { StatCard, Spinner, EmptyState } from '../components/UI';
import { PageHeader } from '../components/UI';
import api from '../lib/api';
import { Package, TrendingUp, Clock, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [topItems, setTopItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/data.php?action=dashboard')
      .then(r => {
        setStats(r.data.stats);
        setTopItems(r.data.top_items);
        setLogs(r.data.recent_logs);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="animate-fade-in-up">
      <PageHeader
        title={`مرحباً، ${user?.full_name} 👋`}
        subtitle="هذه لوحة التحكم الرئيسية لنظام اللوجيستكس"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        <StatCard label="أنواع العهدة" value={stats?.total_types ?? 0}   icon={<Package size={20} color="#0A1628" />} delay={0} />
        <StatCard label="إجمالي الكميات" value={stats?.total_qty ?? 0}   icon={<TrendingUp size={20} color="#1E6539" />} color="#1E6539" delay={80} />
        <StatCard label="متاح الآن" value={stats?.available_qty ?? 0}    icon={<CheckCircle size={20} color="#1E6539" />} color="#1E6539" delay={160} />
        <StatCard label="طلبات معلقة" value={stats?.pending_requests ?? 0} icon={<Clock size={20} color="#D47035" />} color="#D47035" delay={240} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Items */}
        <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #E2E6EA', boxShadow: '0 2px 12px rgba(10,22,40,0.05)' }}>
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: '#0A1628' }}>
            <span className="w-1 h-4 rounded-full inline-block" style={{ background: '#FDBA12' }} />
            أكثر الخامات طلباً
          </h3>
          {topItems.length === 0 ? <EmptyState icon="📊" message="لا توجد بيانات بعد" /> : (
            <div className="space-y-3">
              {topItems.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: i === 0 ? '#FDBA12' : '#F4F6F8', color: i === 0 ? '#0A1628' : '#6C727A' }}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: '#0A1628' }}>{item.name}</div>
                    <div className="h-1.5 mt-1 rounded-full overflow-hidden" style={{ background: '#F4F6F8' }}>
                      <div className="h-full rounded-full transition-all" style={{
                        background: '#FDBA12',
                        width: `${Math.min(100, (item.total_requested / (topItems[0]?.total_requested || 1)) * 100)}%`
                      }} />
                    </div>
                  </div>
                  <span className="text-xs font-bold flex-shrink-0" style={{ color: '#0A1628' }}>
                    {item.total_requested} قطعة
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Logs */}
        <div className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #E2E6EA', boxShadow: '0 2px 12px rgba(10,22,40,0.05)' }}>
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: '#0A1628' }}>
            <span className="w-1 h-4 rounded-full inline-block" style={{ background: '#1E6539' }} />
            آخر النشاطات
          </h3>
          {logs.length === 0 ? <EmptyState icon="📋" message="لا توجد نشاطات بعد" /> : (
            <div className="space-y-3">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: '#FDBA12' }} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold" style={{ color: '#0A1628' }}>{log.action}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#6C727A' }}>
                      {log.full_name} · {new Date(log.timestamp).toLocaleString('ar-EG')}
                    </div>
                    {log.details && <div className="text-xs mt-0.5" style={{ color: '#6C727A' }}>{log.details}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
