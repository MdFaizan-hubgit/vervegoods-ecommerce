import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const IMAGE_PRESETS = [
  { label: 'Headphones Studio', path: '/images/products/headphones.jpg' },
  { label: 'Mechanical Keyboard', path: '/images/products/keyboard.jpg' },
  { label: 'Smartwatch Studio', path: '/images/products/smartwatch.jpg' },
  { label: 'Commuter Backpack', path: '/images/products/backpack.jpg' },
  { label: 'Pour-Over Coffee Set', path: '/images/products/coffee-set.jpg' },
  { label: 'Desk Lamp', path: '/images/products/desk-lamp.jpg' },
  { label: 'Suede Sneakers', path: '/images/products/sneakers.jpg' },
  { label: 'Cotton Overshirt', path: '/images/products/jacket.jpg' },
  { label: 'Studio Desk Bundle', path: '/images/products/desk-bundle.jpg' },
  { label: 'Modular Carry Pouch', path: '/images/products/carry-pouch.jpg' },
];

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    brand: 'VerveGoods',
    categoryId: '',
    price: '',
    compareAtPrice: '',
    stock: '10',
    status: 'active',
    isFeatured: false,
    description: '',
    highlightsText: '',
    colorsText: '',
    sizesText: '',
    imagesText: '/images/products/headphones.jpg',
  });

  useEffect(() => {
    api.get('/categories?includeInactive=true').then((res) => {
      const cats = res.data.categories || [];
      setCategories(cats);
      if (!isEdit && cats.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: prev.categoryId || cats[0]._id }));
      }
    });
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data.product;
        setForm({
          name: p.name || '',
          sku: p.sku || '',
          brand: p.brand || 'VerveGoods',
          categoryId: p.categoryId?._id || p.categoryId || '',
          price: String(p.price ?? ''),
          compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
          stock: String(p.stock ?? 0),
          status: p.status || 'active',
          isFeatured: Boolean(p.isFeatured),
          description: p.description || '',
          highlightsText: (p.highlights || []).join('\n'),
          colorsText: (p.variants?.colors || []).join(', '),
          sizesText: (p.variants?.sizes || []).join(', '),
          imagesText: (p.images || []).join('\n'),
        });
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      brand: form.brand.trim(),
      categoryId: form.categoryId,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      stock: Number(form.stock),
      status: form.status,
      isFeatured: form.isFeatured,
      description: form.description.trim(),
      highlights: form.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      variants: {
        colors: form.colorsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        sizes: form.sizesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      images: form.imagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Product updated successfully.');
      } else {
        await api.post('/products', payload);
        showToast('Product created successfully.');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading product...</div>;
  }

  return (
    <div className="space-y-6">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <h1 className="text-xl font-display font-bold text-slate-900 mb-6">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">SKU *</label>
            <input
              type="text"
              required
              placeholder="VG-AUD-120"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Brand</label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Category *
            </label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Selling Price (₹) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Compare-at / MRP Price (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.compareAtPrice}
              onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Stock Quantity *
            </label>
            <input
              type="number"
              required
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex items-center pt-5">
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600"
              />
              Feature on Storefront Home Page
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Colors (comma separated)
            </label>
            <input
              type="text"
              placeholder="Matte Black, Silver"
              value={form.colorsText}
              onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Sizes / Editions (comma separated)
            </label>
            <input
              type="text"
              placeholder="S, M, L"
              value={form.sizesText}
              onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Highlights (one per line)
            </label>
            <textarea
              rows={3}
              placeholder="45-hour battery life&#10;USB-C fast charging"
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="sm:col-span-2 space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              Product Image URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono text-xs"
            />
            <div className="flex flex-wrap gap-1.5">
              <span className="text-[11px] text-slate-400 self-center mr-1">Quick select:</span>
              {IMAGE_PRESETS.map((img) => (
                <button
                  key={img.path}
                  type="button"
                  onClick={() => setForm({ ...form, imagesText: img.path })}
                  className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg"
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <Link
              to="/admin/products"
              className="px-5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl text-slate-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
