import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Badge, Btn, Modal, FormField, Input, Select, Textarea, Spinner, EmptyState } from '../components/UI';
import api from '../lib/api';
import { Plus, Check, X, RotateCcw } from 'lucide-react';

const EMPTY_FORM = { item_id: '', quantity: '', project_name: '', expected_return_date: '', reason: '' };

export default function Requests() {
  const { isAdmin, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/data.php?action=requests'),
      api.get('/data.php?action=available_items'),
    ]).then(([r1, r2]) => {
      setRequests(r1.data);
      setAvailableItems(r2.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.post('/request_action.php', { ...form, action: 'create' });
      setModal(false); setForm(EMPTY_FORM); load();
    } catch { setError('حدث خطأ، حاول مرة أخرى.'); }
    finally { setSaving(false); }
  };

  const doAction = async (action, id) => {
    await api.post('/request_action.php', { action, request_id: id });
    load();
  };

  const filters = [
    { value: 'all', label: 'الكل' },
    { value: 'pending', label: 'معلقة' },
    { value: 'approved', label: 'مقبولة' },
    { value: 'returned', label: 'مُرجعة' },
    { value: 'rejected', label: 'مرفوضة' },
  ];

  return (
    <div>
      <PageHeader
        title="دورة الطلبات والموافقات"
        subtitle={isAdmin ? 'استعراض وإدارة جميع الطلبات الواردة' : 'قدّم طلبك وتابع حالته'}
        action={!isAdmin && <Btn onClick={() => { setForm(EMPTY_FORM); setError(''); setModal(true); }}><Plus size={16} /> طلب سحب عهدة</Btn>}
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {filters.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
            style={{
              background: filter === f.value ? '#0A1628' : '#fff',
              color: filter === f.value ? '#FDBA12' : '#6C727A',
              border: `1px solid ${filter === f.value ? '#0A1628' : '#E2E6EA'}`,
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E2E6EA', boxShadow: '0 2px 12px rgba(10,22,40,0.05)' }}>
        {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState icon="📋" message="لا توجد طلبات" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F4F6F8', borderBottom: '1px solid #E2E6EA' }}>
                  {['م', 'الأداة', 'الكمية', 'المشروع', 'صاحب الطلب', 'تاريخ الإرجاع', 'الحالة', 'إجراءات'].map((h, i) => (
                    <th key={i} className="px-4 py-3 text-right text-xs font-semibold" style={{ color: '#6C727A' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((req, i) => (
                  <tr key={req.id} className="border-b transition-colors" style={{ borderColor: '#F4F6F8' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFBFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6C727A' }}>{i + 1}</td>
                    <td className="px-4 py-3 font-semibold" style={{ color: '#0A1628' }}>{req.item_name}</td>
                    <td className="px-4 py-3 text-center font-bold" style={{ color: '#0A1628' }}>{req.quantity}</td>
                    <td className="px-4 py-3 text-xs max-w-[120px] truncate" style={{ color: '#2C2C2C' }}>{req.project_name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6C727A' }}>{req.requester_name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6C727A' }}>
                      {req.expected_return_date ? new Date(req.expected_return_date).toLocaleDateString('ar-EG') : '—'}
                    </td>
                    <td className="px-4 py-3"><Badge status={req.status} /></td>
                    <td className="px-4 py-3">
                      {isAdmin && req.status === 'pending' && (
                        <div className="flex gap-1">
                          <button onClick={() => doAction('approve', req.id)} title="قبول"
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ background: 'rgba(30,101,57,0.1)', color: '#1E6539' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(30,101,57,0.2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(30,101,57,0.1)'}>
                            <Check size={14} />
                          </button>
                          <button onClick={() => doAction('reject', req.id)} title="رفض"
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}>
                            <X size={14} />
                          </button>
                        </div>
                      )}
                      {isAdmin && req.status === 'approved' && (
                        <button onClick={() => doAction('return', req.id)} title="تأكيد الإرجاع"
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors"
                          style={{ background: 'rgba(10,22,40,0.08)', color: '#0A1628' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(10,22,40,0.15)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(10,22,40,0.08)'}>
                          <RotateCcw size={13} /> إرجاع
                        </button>
                      )}
                      {(!isAdmin || !['pending', 'approved'].includes(req.status)) && (
                        isAdmin ? null : <span className="text-xs" style={{ color: '#6C727A' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Modal (PM only) */}
      <Modal open={modal} onClose={() => setModal(false)} title="تقديم طلب سحب عهدة">
        {error && <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: '#FEE2E2', color: '#991B1B' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <FormField label="الأداة المطلوبة">
            <Select value={form.item_id} onChange={e => setForm(f => ({ ...f, item_id: e.target.value }))} required>
              <option value="">-- اختر من العهدة المتاحة --</option>
              {availableItems.map(i => (
                <option key={i.id} value={i.id}>{i.name} (متاح: {i.available_qty})</option>
              ))}
            </Select>
          </FormField>
          <FormField label="الكمية المطلوبة">
            <Input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} required min={1} placeholder="أدخل الكمية..." />
          </FormField>
          <FormField label="اسم المشروع / الفعالية">
            <Input value={form.project_name} onChange={e => setForm(f => ({ ...f, project_name: e.target.value }))} required placeholder="مثال: معرض ريادة الأعمال 2025" />
          </FormField>
          <FormField label="تاريخ الإرجاع المتوقع">
            <Input type="date" value={form.expected_return_date} onChange={e => setForm(f => ({ ...f, expected_return_date: e.target.value }))} required />
          </FormField>
          <FormField label="سبب الاستخدام (اختياري)">
            <Textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} rows={2} placeholder="أضف تفاصيل إضافية..." />
          </FormField>
          <Btn type="submit" disabled={saving} className="w-full justify-center mt-2">
            {saving ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
          </Btn>
        </form>
      </Modal>
    </div>
  );
}
