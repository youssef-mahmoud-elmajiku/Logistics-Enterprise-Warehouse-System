import { useEffect, useState } from 'react';
import { PageHeader, Badge, Spinner, EmptyState } from '../components/UI';
import api from '../lib/api';

export default function Reports() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = (p = 1) => {
    setLoading(true);
    api.get(`/data.php?action=logs&page=${p}`)
      .then(r => { setLogs(r.data.logs); setTotalPages(r.data.total_pages); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  return (
    <div>
      <PageHeader
        title="التقارير وتتبع المسار"
        subtitle="سجل رقمي كامل لكل حركة في منظومة اللوجيستكس"
      />

      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E2E6EA', boxShadow: '0 2px 12px rgba(10,22,40,0.05)' }}>
        {loading ? <Spinner /> : logs.length === 0 ? <EmptyState icon="📜" message="لا توجد سجلات بعد" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F4F6F8', borderBottom: '1px solid #E2E6EA' }}>
                  {['م', 'التاريخ والوقت', 'المستخدم', 'الدور', 'الإجراء', 'التفاصيل'].map((h, i) => (
                    <th key={i} className="px-4 py-3 text-right text-xs font-semibold" style={{ color: '#6C727A' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log.id} className="border-b transition-colors" style={{ borderColor: '#F4F6F8' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFBFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6C727A' }}>{(page - 1) * 20 + i + 1}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: '#6C727A' }}>
                      {new Date(log.timestamp).toLocaleString('ar-EG')}
                    </td>
                    <td className="px-4 py-3 font-semibold" style={{ color: '#0A1628' }}>{log.full_name}</td>
                    <td className="px-4 py-3"><Badge status={log.role} /></td>
                    <td className="px-4 py-3 font-medium" style={{ color: '#1E6539' }}>{log.action}</td>
                    <td className="px-4 py-3 text-xs max-w-xs" style={{ color: '#6C727A' }}>{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="w-8 h-8 rounded-lg text-xs font-bold transition-all"
              style={{
                background: p === page ? '#0A1628' : '#fff',
                color: p === page ? '#FDBA12' : '#6C727A',
                border: `1px solid ${p === page ? '#0A1628' : '#E2E6EA'}`,
              }}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
