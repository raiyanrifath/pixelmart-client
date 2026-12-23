import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BadgeCheck,
  Edit3,
  Loader2,
  Package,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch, formatCurrency, formatDate, uploadImageFile } from '../../lib/api';
import type { CategoryDTO, PaginatedResponse, ProductDTO, ReviewDTO } from '../../../shared/types';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  SafeImage,
  SkeletonTable,
  StatusLabel,
} from '../../components/ui/Primitives';

interface SellerOverviewData {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossRevenue: number;
    platformCommission: number;
    estimatedEarnings: number;
    averageRating: number;
  };
  monthlyChart: { month: string; sales: number; gross: number; earnings: number }[];
  bestSellingProducts: ProductDTO[];
}

export function SellerOverviewPage() {
  const [data, setData] = useState<SellerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<SellerOverviewData>('/api/seller/overview')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable rows={6} />;

  const s = data?.stats ?? {
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    rejectedProducts: 0,
    totalSales: 0,
    grossRevenue: 0,
    platformCommission: 0,
    estimatedEarnings: 0,
    averageRating: 0,
  };

  return (
    <div className="space-y-8">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Total Products</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">{s.totalProducts}</p>
          <p className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
            {s.approvedProducts} live · {s.pendingProducts} pending · {s.rejectedProducts} rejected
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Verified Sales</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">{s.totalSales}</p>
          <p className="mt-1 text-[11px] text-slate-500">Paid orders only</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Estimated Earnings (90%)</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {formatCurrency(s.estimatedEarnings)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 font-mono tabular-nums">
            Gross {formatCurrency(s.grossRevenue)} · 10% fee
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Average Rating</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {s.averageRating > 0 ? `${s.averageRating.toFixed(1)} / 5` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Across reviewed assets</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Monthly Sales Volume</h2>
          {data && data.monthlyChart.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="sales" name="Units Sold" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-slate-500">
              Verified monthly sales charts appear once your approved products receive paid orders.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Monthly Net Earnings (90% USD)</h2>
          {data && data.monthlyChart.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatCurrency(Number(val ?? 0))} />
                  <Area
                    type="monotone"
                    dataKey="earnings"
                    name="Net Earnings"
                    stroke="#16a34a"
                    fill="#dcfce7"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-slate-500">
              Net creator earnings history appears after your first paid order.
            </p>
          )}
        </div>
      </div>

      {/* Best Selling Products */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Best-Selling Products</h2>
          <Link
            to="/dashboard/seller/products/add"
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Product
          </Link>
        </div>
        {!data || data.bestSellingProducts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No products submitted yet. Publish your first digital asset to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Price</th>
                  <th className="px-5 py-3 font-medium text-right">Sales</th>
                  <th className="px-5 py-3 font-medium text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bestSellingProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{p.title}</td>
                    <td className="px-5 py-3.5"><StatusLabel status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{formatCurrency(p.effectivePrice)}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{p.totalSales}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">
                      {p.averageRating > 0 ? p.averageRating.toFixed(1) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function SellerAddProductPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [previewImagesRaw, setPreviewImagesRaw] = useState('');
  const [regularPrice, setRegularPrice] = useState('49');
  const [discountPrice, setDiscountPrice] = useState('');
  const [tagsRaw, setTagsRaw] = useState('ui-kit, figma, saas');
  const [fileType, setFileType] = useState('ZIP');
  const [fileSize, setFileSize] = useState('');
  const [digitalFile, setDigitalFile] = useState<File | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ categories: CategoryDTO[] }>('/api/public/categories')
      .then((res) => {
        setCategories(res.categories);
        if (res.categories[0]) setCategorySlug(res.categories[0].slug);
      })
      .catch(() => {});
  }, []);

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const url = await uploadImageFile(file);
      setThumbnailUrl(url);
      toast.success('Thumbnail uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!digitalFile) {
      setError('Please select a digital product file to upload into private storage.');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('categorySlug', categorySlug);
      form.append('shortDescription', shortDescription);
      form.append('fullDescription', fullDescription);
      form.append('thumbnailUrl', thumbnailUrl);
      form.append(
        'previewImages',
        JSON.stringify(
          previewImagesRaw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      form.append('regularPrice', regularPrice);
      if (discountPrice.trim() !== '') form.append('discountPrice', discountPrice);
      form.append(
        'tags',
        JSON.stringify(
          tagsRaw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      form.append('fileType', fileType);
      if (fileSize.trim()) form.append('fileSize', fileSize);
      form.append('digitalFile', digitalFile);

      await apiFetch('/api/seller/products', {
        method: 'POST',
        body: form,
      });

      toast.success('Product submitted! Status is Pending Admin approval.');
      navigate('/dashboard/seller/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-slate-900">Submit New Digital Product</h2>
      <p className="mt-1 text-xs text-slate-500">
        All new listings start in Pending status for admin quality review. Digital files are stored privately.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Product Name *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Vantage Admin Dashboard Kit"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
            <select
              required
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Short Description *</label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Crisp 1-2 sentence summary shown on product cards"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Description *</label>
          <textarea
            rows={5}
            required
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detail included components, software versions, documentation, and licensing scope..."
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Thumbnail Image URL *</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="/uploads/... or https://..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap">
                {uploadingThumb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Upload
                <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Preview Image URLs (comma-separated)
            </label>
            <input
              type="text"
              value={previewImagesRaw}
              onChange={(e) => setPreviewImagesRaw(e.target.value)}
              placeholder="https://..., https://..."
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        {/* Private Digital Asset Upload */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <label className="block text-xs font-semibold text-slate-800 mb-1.5">
            Private Digital Product File * (Max 50 MB — ZIP, FIG, PDF, JSON, SVG, etc.)
          </label>
          <input
            type="file"
            required
            onChange={(e) => setDigitalFile(e.target.files?.[0] || null)}
            className="block w-full text-xs text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
          />
          {digitalFile && (
            <p className="mt-2 text-xs font-mono text-emerald-700">
              Selected: {digitalFile.name} ({(digitalFile.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Regular Price ($) *</label>
            <input
              type="number"
              min={1}
              step="0.01"
              required
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Discount Price ($)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Type *</label>
            <input
              type="text"
              required
              value={fileType}
              onChange={(e) => setFileType(e.target.value)}
              placeholder="FIGMA / ZIP"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">File Size Label</label>
            <input
              type="text"
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="Auto if empty"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tags (comma-separated) *</label>
          <input
            type="text"
            required
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="figma, saas, dashboard, react"
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Product for Approval
        </button>
      </form>
    </div>
  );
}

export function SellerProductsPage() {
  const toast = useToast();
  const [data, setData] = useState<PaginatedResponse<ProductDTO> | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<ProductDTO | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDiscount, setEditDiscount] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<PaginatedResponse<ProductDTO>>(
        `/api/seller/products?status=${statusFilter}&page=${page}&pageSize=8`
      );
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/api/seller/products/${deleteId}`, { method: 'DELETE' });
      toast.success('Product deleted.');
      setDeleteId(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      await apiFetch(`/api/seller/products/${editTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          regularPrice: Number(editPrice),
          discountPrice: editDiscount === '' ? null : Number(editDiscount),
        }),
      });
      toast.success('Product updated.');
      setEditTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70">
          {['all', 'approved', 'pending', 'rejected', 'archived'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <Link
          to="/dashboard/seller/products/add"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" /> Add New Product
        </Link>
      </div>

      {loading ? (
        <SkeletonTable rows={5} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No products in this view"
          description="Upload your first digital product with a private release package to begin selling."
          action={
            <Link to="/dashboard/seller/products/add" className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Price</th>
                  <th className="px-5 py-3 font-medium text-right">Sales</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                          <SafeImage src={p.thumbnailUrl} alt={p.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate max-w-xs">{p.title}</p>
                          <p className="text-xs text-slate-500 font-mono">
                            {p.categoryName} · {p.fileType}
                          </p>
                          {p.status === 'rejected' && p.rejectionReason && (
                            <p className="mt-1 text-xs text-red-600">Reason: {p.rejectionReason}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><StatusLabel status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{formatCurrency(p.effectivePrice)}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{p.totalSales}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditTarget(p);
                            setEditTitle(p.title);
                            setEditPrice(String(p.regularPrice));
                            setEditDiscount(p.discountPrice !== null && p.discountPrice !== undefined ? String(p.discountPrice) : '');
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(p.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-5">
            <PaginationBar
              currentPage={data.currentPage}
              totalPages={data.totalPages}
              totalCount={data.totalCount}
              pageSize={data.pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Quick Edit Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-base font-semibold text-slate-900">Edit Product Details</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Regular Price ($)</label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Price ($)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={editDiscount}
                  onChange={(e) => setEditDiscount(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete this product?"
        description="This permanently removes the listing from your catalog."
        confirmLabel="Delete Product"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

interface SellerSaleRow {
  orderId: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  transactionId: string;
  productId: string;
  productTitle: string;
  unitPrice: number;
  commissionAmount: number;
  sellerNetAmount: number;
  createdAt: string;
}

export function SellerSalesPage() {
  const [data, setData] = useState<PaginatedResponse<SellerSaleRow> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<PaginatedResponse<SellerSaleRow>>(`/api/seller/sales?page=${page}&pageSize=10`)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <SkeletonTable rows={5} />;

  if (!data || data.items.length === 0) {
    return (
      <EmptyState
        title="No paid sales yet"
        description="Only verified paid orders appear in your creator sales ledger."
      />
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-5 py-3 font-medium">Buyer</th>
              <th className="px-5 py-3 font-medium text-right">Sale Price</th>
              <th className="px-5 py-3 font-medium text-right">Fee (10%)</th>
              <th className="px-5 py-3 font-medium text-right">Your Net (90%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((row, idx) => (
              <tr key={`${row.orderId}-${row.productId}-${idx}`} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-mono text-xs font-semibold text-slate-900">{row.orderNumber}</p>
                  <p className="text-[11px] text-slate-500">{formatDate(row.createdAt)}</p>
                </td>
                <td className="px-5 py-3.5 font-medium text-slate-900 max-w-xs truncate">{row.productTitle}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{row.buyerName}</td>
                <td className="px-5 py-3.5 text-right font-mono tabular-nums">{formatCurrency(row.unitPrice)}</td>
                <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-500">
                  −{formatCurrency(row.commissionAmount)}
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-emerald-700">
                  {formatCurrency(row.sellerNetAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-5 pb-5">
        <PaginationBar
          currentPage={data.currentPage}
          totalPages={data.totalPages}
          totalCount={data.totalCount}
          pageSize={data.pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}

interface EarningsPayload {
  commissionRate: number;
  sellerShareRate: number;
  totals: {
    totalUnits: number;
    grossSales: number;
    commissionTotal: number;
    netEarnings: number;
  };
  byProduct: {
    productId: string;
    title: string;
    unitsSold: number;
    grossSales: number;
    commissionAmount: number;
    netEarnings: number;
  }[];
}

export function SellerEarningsPage() {
  const [data, setData] = useState<EarningsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<EarningsPayload>('/api/seller/earnings')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable rows={5} />;

  const totals = data?.totals ?? { totalUnits: 0, grossSales: 0, commissionTotal: 0, netEarnings: 0 };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Gross Paid Sales</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">
            {formatCurrency(totals.grossSales)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono">{totals.totalUnits} verified units</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Platform Commission (10%)</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-700 tabular-nums">
            {formatCurrency(totals.commissionTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Covers Stripe fees & private storage</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <p className="text-xs font-medium text-emerald-800">Net Creator Earnings (90%)</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {formatCurrency(totals.netEarnings)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Calculated strictly from paid orders</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Earnings Breakdown by Product</h2>
        </div>
        {!data || data.byProduct.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Product-level earnings appear after your first verified sale.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium text-right">Units Sold</th>
                  <th className="px-5 py-3 font-medium text-right">Gross</th>
                  <th className="px-5 py-3 font-medium text-right">Commission (10%)</th>
                  <th className="px-5 py-3 font-medium text-right">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.byProduct.map((p) => (
                  <tr key={p.productId}>
                    <td className="px-5 py-3.5 font-medium text-slate-900">{p.title}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{p.unitsSold}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{formatCurrency(p.grossSales)}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-500">
                      −{formatCurrency(p.commissionAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-emerald-700">
                      {formatCurrency(p.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function SellerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ reviews: ReviewDTO[] }>('/api/seller/reviews')
      .then((res) => setReviews(res.reviews))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable rows={4} />;

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No product reviews yet"
        description="Verified reviews from buyers who purchase your products will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((rev) => (
        <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">{rev.productTitle}</p>
              <p className="text-xs text-slate-500">
                Reviewed by {rev.buyerName} · {formatDate(rev.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
        </div>
      ))}
    </div>
  );
}

export function SellerProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [storeName, setStoreName] = useState(user?.storeName || '');
  const [storeBio, setStoreBio] = useState(user?.storeBio || '');
  const [image, setImage] = useState(user?.image || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/seller/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, storeName, storeBio, image: image || null }),
      });
      await refreshUser();
      toast.success('Seller store profile saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save store profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Creator Store Profile</h2>
        {user?.isVerifiedSeller && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600">
            <BadgeCheck className="h-4 w-4" /> Verified Creator
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Creator Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Store Name</label>
          <input
            type="text"
            required
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Store Bio</label>
          <textarea
            rows={4}
            value={storeBio}
            onChange={(e) => setStoreBio(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Avatar URL</label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Save Store Settings
        </button>
      </form>
    </div>
  );
}
