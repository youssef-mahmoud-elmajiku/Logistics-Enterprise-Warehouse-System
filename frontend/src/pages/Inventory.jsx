import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Badge, Btn, Modal, FormField, Input, Select, Textarea, Spinner, EmptyState } from '../components/UI';
import api from '../lib/api';
import { Plus, Search, Edit2, X } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'available', label: 'متاح للاستخدام' },
  { value: 'maintenance', label: 'يحتاج صيانة' },
  { value: 'missing', label: 'مفقود' },
];

const EMPTY_FORM = { name: '', description: '', qty: '', status: 'available' };

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | item object
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/data.php?action=inventory').then(r => setItems(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(EMPTY_FORM); setError(''); setModal('add'); };
  const openEdit = item => { setForm({ ...item, qty: item.total_qty }); setError(''); setModal(item); };
  const closeModal = () => setModal(null);

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      if (modal === 'add') {
        await api.post('/inventory_action.php', { ...form, action: 'add' });
      } else {
        await api.post('/inventory_action.php', { ...form, action: 'update', id: modal.id });
      }
      closeModal(); load();
    } catch { setError('حدث خطأ، حاول مرة أخرى.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirm('هل أنت متأكد من حذف هذه الأداة نهائياً؟')) return;
    await api.post('/inventory_action.php', { action: 'delete', id: modal.id });
    closeModal(); load();
  };

  return (
    <div>
      <PageHeader
        title="العهدة والمخزون الحي"
        subtitle="إجمالي الموارد المتاحة مع تحديث لحظي"
        action={isAdmin && <Btn onClick={openAdd}><Plus size={16} /> إضافة عهدة</Btn>}
      />

      {/* Search */}
      <div className="relative mb-5">
        <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: '#6C727A' }} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="ابحث باسم الأداة..."
          className="w-full pe-10 px-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: '#fff', border: '1.5px solid #E2E6EA', color: '#2C2C2C', fontFamily: 'Cairo', maxWidth: 340 }}
          onFocus={e => e.target.style.borderColor = '#FDBA12'}
          onBlur={e => e.target.style.borderColor = '#E2E6EA'}
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid #E2E6EA', boxShadow: '0 2px 12px rgba(10,22,40,0.05)' }}>
        {loading ? <Spinner /> : filtered.length === 0 ? <EmptyState icon="📦" message="لا توجد عناصر" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#F4F6F8', borderBottom: '1px solid #E2E6EA' }}>
                  {['م', 'اسم الأداة', 'الوصف', 'الكمية الكلية', 'المتاح', 'الحالة', isAdmin && ''].filter(Boolean).map((h, i) => (
                    <th key={i} className="px-4 py-3 text-right text-xs font-semibold" style={{ color: '#6C727A' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <tr key={item.id} className="border-b transition-colors"
                    style={{ borderColor: '#F4F6F8' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FAFBFC'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6C727A' }}>{i + 1}</td>
                    <td className="px-4 py-3 font-semibold" style={{ color: '#0A1628' }}>{item.name}</td>
                    <td className="px-4 py-3 text-xs max-w-xs truncate" style={{ color: '#6C727A' }}>{item.description || '—'}</td>
                    <td className="px-4 py-3 font-medium text-center" style={{ color: '#0A1628' }}>{item.total_qty}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-base" style={{ color: item.available_qty > 0 ? '#1E6539' : '#EF4444' }}>
                        {item.available_qty}
                      </span>
                    </td>
                    <td className="px-4 py-3"><Badge status={item.status} /></td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <button onClick={() => openEdit(item)}
                          className="p-1.5 rounded-lg transition-colors"
                          style={{ color: '#6C727A' }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#F4F6F8'; e.currentTarget.style.color = '#0A1628'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6C727A'; }}>
                          <Edit2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={!!modal} onClose={closeModal} title={modal === 'add' ? 'إضافة عهدة جديدة' : 'تعديل العهدة'}>
        {error && <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: '#FEE2E2', color: '#991B1B' }}>{error}</div>}
        <form onSubmit={handleSave} className="space-y-0">
          <FormField label="اسم الأداة">
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="مثال: شاشة عرض، طاولة، ميكروفون..." />
          </FormField>
          <FormField label="الوصف (اختياري)">
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="وصف مختصر..." />
          </FormField>
          {modal === 'add' ? (
            <FormField label="الكمية الإجمالية">
              <Input type="number" value={form.qty} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} required min={1} placeholder="أدخل الكمية..." />
            </FormField>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <FormField label="الكمية الكلية">
                <Input type="number" value={form.total_qty} onChange={e => setForm(f => ({ ...f, total_qty: e.target.value }))} required min={0} />
              </FormField>
              <FormField label="المتاح حالياً">
                <Input type="number" value={form.available_qty} onChange={e => setForm(f => ({ ...f, available_qty: e.target.value }))} required min={0} />
              </FormField>
            </div>
          )}
          <FormField label="الحالة">
            <Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
          <div className="flex gap-2 mt-5">
            <Btn type="submit" disabled={saving} className="flex-1 justify-center">
              {saving ? 'جارٍ الحفظ...' : (modal === 'add' ? 'إضافة' : 'حفظ التعديلات')}
            </Btn>
            {modal !== 'add' && <Btn variant="danger" onClick={handleDelete} type="button"><X size={15} /></Btn>}
          </div>
        </form>
      </Modal>
    </div>
  );
}
