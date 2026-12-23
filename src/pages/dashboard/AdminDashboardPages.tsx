import React, { useCallback, useEffect, useState } from 'react';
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
  Check,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { apiFetch, formatCurrency, formatDate } from '../../lib/api';
import type {
  CouponDTO,
  OrderDTO,
  PaginatedResponse,
  PaymentDTO,
  ProductDTO,
  ReviewDTO,
  SellerApplicationDTO,
  UserProfile,
  UserRole,
} from '../../../shared/types';
import { useToast } from '../../contexts/ToastContext';
import {
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  SkeletonTable,
  StatusLabel,
  UserAvatar,
} from '../../components/ui/Primitives';

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    totalProducts: number;
    pendingProductApprovals: number;
    pendingSellerApplications: number;
    pendingApprovals: number;
    totalOrders: number;
    paidOrders: number;
    verifiedGrossRevenue: number;
  };
  monthlyRevenueChart: { month: string; orders: number; revenue: number }[];
  userRegistrationsChart: { month: string; registrations: number }[];
  categoryDistribution: { name: string; count: number; sales: number }[];
}

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminOverviewData>('/api/admin/overview')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonTable rows={6} />;

  const s = data?.stats ?? {
    totalUsers: 0,
    totalSellers: 0,
    totalBuyers: 0,
    totalAdmins: 0,
    totalProducts: 0,
    pendingProductApprovals: 0,
    pendingSellerApplications: 0,
    pendingApprovals: 0,
    totalOrders: 0,
    paidOrders: 0,
    verifiedGrossRevenue: 0,
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Total Users</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">{s.totalUsers}</p>
          <p className="mt-1 text-[11px] text-slate-500 font-mono">
            {s.totalBuyers} buyers · {s.totalSellers} sellers
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Total Products</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">{s.totalProducts}</p>
          <p className="mt-1 text-[11px] text-amber-700 font-mono">
            {s.pendingApprovals} pending approvals
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Total Orders</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-slate-900 tabular-nums">{s.totalOrders}</p>
          <p className="mt-1 text-[11px] text-slate-500 font-mono">{s.paidOrders} verified paid</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Verified Gross Revenue</p>
          <p className="mt-1.5 text-2xl font-bold font-mono text-emerald-700 tabular-nums">
            {formatCurrency(s.verifiedGrossRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Settled Stripe transactions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Monthly Verified Revenue & Orders</h2>
          {data && data.monthlyRevenueChart.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRevenueChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val, name) =>
                      name === 'Revenue' ? formatCurrency(Number(val ?? 0)) : String(val ?? 0)
                    }
                  />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563eb" fill="#dbeafe" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-slate-500">No paid revenue history yet.</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Product Category Distribution</h2>
          {data && data.categoryDistribution.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Approved Products" fill="#0f172a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-slate-500">No approved categories yet.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Monthly User Registrations</h2>
        {data && data.userRegistrationsChart.length > 0 ? (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.userRegistrationsChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="registrations" name="New Accounts" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-12 text-center text-xs text-slate-500">No registration trend yet.</p>
        )}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const toast = useToast();
  const [data, setData] = useState<PaginatedResponse<UserProfile> | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ role: roleFilter, page: String(page), pageSize: '10' });
      if (search.trim()) qs.set('q', search.trim());
      const res = await apiFetch<PaginatedResponse<UserProfile>>(`/api/admin/users?${qs.toString()}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateUser = async (userId: string, body: { role?: UserRole; isBlocked?: boolean; isVerifiedSeller?: boolean }) => {
    try {
      await apiFetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      toast.success('User account updated.');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update user.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Roles</option>
          <option value="buyer">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No users match your search" description="Try broadening the role or keyword filter." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium text-right">Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={u.name} image={u.image} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="font-semibold text-slate-900 truncate">{u.name}</p>
                            {u.isVerifiedSeller && <BadgeCheck className="h-3.5 w-3.5 text-blue-600" />}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => void updateUser(u.id, { role: e.target.value as UserRole })}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium capitalize"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusLabel status={u.isBlocked ? 'blocked' : 'active'} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {u.role === 'seller' && (
                          <button
                            type="button"
                            onClick={() => void updateUser(u.id, { isVerifiedSeller: !u.isVerifiedSeller })}
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 whitespace-nowrap"
                          >
                            {u.isVerifiedSeller ? 'Remove Badge' : 'Verify Seller'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void updateUser(u.id, { isBlocked: !u.isBlocked })}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                            u.isBlocked
                              ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              : 'border-red-200 text-red-600 hover:bg-red-50'
                          }`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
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
    </div>
  );
}

export function AdminSellersPage() {
  const toast = useToast();
  const [applications, setApplications] = useState<SellerApplicationDTO[]>([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<SellerApplicationDTO | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ applications: SellerApplicationDTO[] }>(
        `/api/admin/seller-applications?status=${status}`
      );
      setApplications(res.applications);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleApprove = async (app: SellerApplicationDTO, verified: boolean) => {
    try {
      await apiFetch(`/api/admin/seller-applications/${app.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'approve', grantVerifiedBadge: verified }),
      });
      toast.success(`Approved ${app.storeName} and upgraded user to Seller.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Approval failed.');
    }
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    try {
      await apiFetch(`/api/admin/seller-applications/${rejectTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'reject', adminNote: reason }),
      });
      toast.info(`Rejected application for ${rejectTarget.storeName}.`);
      setRejectTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Rejection failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 w-fit">
        {['all', 'pending', 'approved', 'rejected'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatus(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
              status === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonTable rows={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No seller applications in this queue"
          description="Incoming creator applications submitted via Become a Seller appear here."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-semibold text-slate-900">{app.storeName}</h3>
                    <StatusLabel status={app.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Applicant: {app.userName} ({app.userEmail}) · Applied {formatDate(app.createdAt)}
                  </p>
                </div>
                {app.status === 'pending' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleApprove(app, true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <BadgeCheck className="h-3.5 w-3.5" /> Approve & Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleApprove(app, false)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectTarget(app)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{app.storeDescription}</p>
              <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                <span>Specialties: {app.specialties.join(', ')}</span>
                {app.portfolioUrl && (
                  <a
                    href={app.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Portfolio Link
                  </a>
                )}
              </div>
              {app.adminNote && <p className="text-xs text-red-600">Review note: {app.adminNote}</p>}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.storeName}"?`}
        description="Provide constructive feedback explaining why this seller application was declined."
        confirmLabel="Reject Application"
        requireReason
        reasonLabel="Rejection Note"
        onCancel={() => setRejectTarget(null)}
        onConfirm={(reason) => void handleReject(reason)}
      />
    </div>
  );
}

export function AdminProductsPage() {
  const toast = useToast();
  const [data, setData] = useState<PaginatedResponse<ProductDTO> | null>(null);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<ProductDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status, page: String(page), pageSize: '10' });
      if (search.trim()) qs.set('q', search.trim());
      const res = await apiFetch<PaginatedResponse<ProductDTO>>(`/api/admin/products?${qs.toString()}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const setProductStatus = async (productId: string, nextStatus: string, rejectionReason?: string) => {
    try {
      await apiFetch(`/api/admin/products/${productId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, rejectionReason }),
      });
      toast.success(`Product marked ${nextStatus}.`);
      setRejectTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/admin/products/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Product deleted permanently.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70">
          {['all', 'pending', 'approved', 'rejected', 'archived'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatus(st);
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                status === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search products..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No products found" description="No listings match the selected status filter." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Seller</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Price</th>
                  <th className="px-5 py-3 font-medium text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 max-w-xs truncate">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.categoryName} · {p.fileType}
                      </p>
                      {p.rejectionReason && (
                        <p className="text-xs text-red-600 mt-0.5">Rejected: {p.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {p.seller?.storeName || p.seller?.name || 'Creator'}
                    </td>
                    <td className="px-5 py-3.5"><StatusLabel status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums">{formatCurrency(p.effectivePrice)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {p.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => void setProductStatus(p.id, 'approved')}
                            className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                        )}
                        {p.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => setRejectTarget(p)}
                            className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Reject
                          </button>
                        )}
                        {p.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => void setProductStatus(p.id, 'archived')}
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Archive
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:text-red-600"
                          aria-label="Delete product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.title}"?`}
        description="A clear rejection reason is mandatory and will be shown to the seller."
        confirmLabel="Reject Product"
        requireReason
        reasonLabel="Rejection Reason"
        onCancel={() => setRejectTarget(null)}
        onConfirm={(reason) => {
          if (rejectTarget) void setProductStatus(rejectTarget.id, 'rejected', reason);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This permanently removes the product from MongoDB."
        confirmLabel="Delete Permanently"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

export function AdminOrdersPage() {
  const [data, setData] = useState<PaginatedResponse<OrderDTO> | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ status, page: String(page), pageSize: '10' });
    if (search.trim()) qs.set('q', search.trim());
    apiFetch<PaginatedResponse<OrderDTO>>(`/api/admin/orders?${qs.toString()}`)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, status, page]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Order ID or Buyer Email..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No orders found" description="No orders matched your Order ID, email, or status query." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Buyer</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Total</th>
                  <th className="px-5 py-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">{o.orderNumber}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-medium text-slate-900">{o.buyerName || 'Buyer'}</p>
                      <p className="text-[11px] text-slate-500">{o.buyerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                      {o.items.map((i) => i.title).join(', ')}
                    </td>
                    <td className="px-5 py-3.5"><StatusLabel status={o.paymentStatus} /></td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-500">{formatDate(o.createdAt)}</td>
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
    </div>
  );
}

export function AdminPaymentsPage() {
  const [data, setData] = useState<PaginatedResponse<PaymentDTO> | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(page), pageSize: '10' });
    if (search.trim()) qs.set('q', search.trim());
    apiFetch<PaginatedResponse<PaymentDTO>>(`/api/admin/payments?${qs.toString()}`)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search, page]);

  return (
    <div className="space-y-5">
      <div className="relative w-full sm:w-80">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search Transaction ID, Order, or Email..."
          className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      {loading ? (
        <SkeletonTable rows={6} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No payment records yet" description="Verified Stripe payment transactions appear here." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-medium">Transaction ID</th>
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Buyer</th>
                  <th className="px-5 py-3 font-medium">Gateway</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                  <th className="px-5 py-3 font-medium text-right">Validated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-900 max-w-[180px] truncate">
                      {p.transactionId}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{p.orderNumber || p.orderId}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{p.buyerEmail || p.buyerName}</td>
                    <td className="px-5 py-3.5 text-xs font-medium uppercase text-slate-700">{p.gateway}</td>
                    <td className="px-5 py-3.5"><StatusLabel status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-500">{formatDate(p.validatedAt)}</td>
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
    </div>
  );
}

export function AdminReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [moderateTarget, setModerateTarget] = useState<ReviewDTO | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ reviews: ReviewDTO[] }>('/api/admin/reviews');
      setReviews(res.reviews);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleModerate = async (reason: string) => {
    if (!moderateTarget) return;
    try {
      await apiFetch(`/api/admin/reviews/${moderateTarget.id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ moderationReason: reason }),
      });
      toast.success('Review removed and product rating recalculated.');
      setModerateTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Moderation failed.');
    }
  };

  if (loading) return <SkeletonTable rows={5} />;

  return (
    <div className="space-y-4">
      {reviews.length === 0 ? (
        <EmptyState title="No customer reviews" description="Reviews published by verified purchasers appear here." />
      ) : (
        reviews.map((rev) => (
          <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-slate-900">{rev.productTitle || 'Product'}</p>
                {rev.isRemoved && <StatusLabel status="removed" />}
              </div>
              <p className="text-xs text-slate-500">
                By {rev.buyerName} · {formatDate(rev.createdAt)} ·{' '}
                <span className="inline-flex items-center gap-0.5 text-amber-500 font-mono">
                  <Star className="h-3 w-3 fill-amber-400" /> {rev.rating}.0
                </span>
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
              {rev.moderationReason && (
                <p className="text-xs text-red-600">Moderation reason: {rev.moderationReason}</p>
              )}
            </div>
            {!rev.isRemoved && (
              <button
                type="button"
                onClick={() => setModerateTarget(rev)}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 shrink-0 whitespace-nowrap"
              >
                Remove Review
              </button>
            )}
          </div>
        ))
      )}

      <ConfirmDialog
        open={Boolean(moderateTarget)}
        title="Remove inappropriate review?"
        description="A moderation reason is required for audit compliance. Product rating will recalculate automatically."
        confirmLabel="Remove Review"
        requireReason
        reasonLabel="Moderation Reason"
        onCancel={() => setModerateTarget(null)}
        onConfirm={(reason) => void handleModerate(reason)}
      />
    </div>
  );
}

export function AdminCouponsPage() {
  const toast = useToast();
  const [coupons, setCoupons] = useState<CouponDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('15');
  const [minOrderAmount, setMinOrderAmount] = useState('20');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ coupons: CouponDTO[] }>('/api/admin/coupons');
      setCoupons(res.coupons);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount) || 0,
        }),
      });
      toast.success(`Coupon ${code.toUpperCase()} created.`);
      setCode('');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to create coupon.');
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (c: CouponDTO) => {
    try {
      await apiFetch(`/api/admin/coupons/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const removeCoupon = async (id: string) => {
    try {
      await apiFetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
      toast.success('Coupon deleted.');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Code</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="SPRING25"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono uppercase"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed ($)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Value</label>
          <input
            type="number"
            min={1}
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Min Order ($)</label>
          <input
            type="number"
            min={0}
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 h-[38px]"
        >
          {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Create
        </button>
      </form>

      {loading ? (
        <SkeletonTable rows={3} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Discount</th>
                <th className="px-5 py-3 font-medium">Min Order</th>
                <th className="px-5 py-3 font-medium">Uses</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">{c.code}</td>
                  <td className="px-5 py-3.5 font-mono">
                    {c.discountType === 'percent' ? `${c.discountValue}%` : formatCurrency(c.discountValue)}
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums">{formatCurrency(c.minOrderAmount)}</td>
                  <td className="px-5 py-3.5 font-mono tabular-nums">{c.usedCount}</td>
                  <td className="px-5 py-3.5"><StatusLabel status={c.isActive ? 'active' : 'archived'} /></td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => void toggleActive(c)}
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {c.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeCoupon(c.id)}
                      className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
