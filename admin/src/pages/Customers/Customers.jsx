import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { FaSearch, FaTimes, FaFileCsv, FaUsers, FaSyncAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { formatINR, apiError } from '../Tiffins/tiffinUtils';
import { EmptyState, TableSkeleton } from '../../components/Feedback/Feedback';
import './Customers.css';

const url = import.meta.env.VITE_BACKEND_URL;

const SORTS = [
  { key: 'spent', label: 'Most spent', fn: (a, b) => b.totalSpent - a.totalSpent },
  { key: 'orders', label: 'Most orders', fn: (a, b) => b.totalOrders - a.totalOrders },
  { key: 'recent', label: 'Recent order', fn: (a, b) => new Date(b.lastOrderAt || 0) - new Date(a.lastOrderAt || 0) },
  { key: 'joined', label: 'Newest sign-up', fn: (a, b) => new Date(b.joinedAt) - new Date(a.joinedAt) },
  { key: 'name', label: 'Name (A–Z)', fn: (a, b) => a.name.localeCompare(b.name) },
];

const FILTERS = [
  { key: 'all', label: 'All customers', test: () => true },
  { key: 'ordered', label: 'Has ordered', test: (c) => c.totalOrders > 0 },
  { key: 'never', label: 'Never ordered', test: (c) => c.totalOrders === 0 },
  { key: 'tiffin', label: 'Tiffin customers', test: (c) => c.tiffinOrders > 0 },
  { key: 'produce', label: 'Produce customers', test: (c) => c.produceOrders > 0 },
];

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const csvDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Quote every field; neutralise values a spreadsheet would run as a formula
const csvCell = (v) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

const downloadCsv = (rows) => {
  const header = ['Name', 'Email', 'Phone', 'City', 'Joined', 'Produce orders', 'Tiffin orders', 'Total orders',
    'Produce spent (INR)', 'Tiffin spent (INR)', 'Total spent (INR)', 'Cancelled/failed', 'First order', 'Last order'];
  const lines = rows.map((c) => [
    c.name, c.email, c.phone, c.city, csvDate(c.joinedAt), c.produceOrders, c.tiffinOrders, c.totalOrders,
    c.produceSpent, c.tiffinSpent, c.totalSpent, c.cancelledOrders, csvDate(c.firstOrderAt), csvDate(c.lastOrderAt),
  ].map(csvCell).join(','));
  // BOM so Excel opens UTF-8 (₹, non-English names) correctly
  const blob = new Blob(['﻿' + [header.map(csvCell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `chanvi-farms-customers-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('spent');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${url}/api/admin/customers`);
      if (!res.data?.success) throw new Error(res.data?.message || 'Could not load customers');
      setCustomers(res.data.data || []);
    } catch (err) {
      setError(apiError(err, 'Could not load customers'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    const test = FILTERS.find((f) => f.key === filter)?.test || (() => true);
    const sorter = SORTS.find((s) => s.key === sort)?.fn;
    return customers
      .filter(test)
      .filter((c) => !q
        || c.name.toLowerCase().includes(q)
        || c.email.toLowerCase().includes(q)
        || c.city.toLowerCase().includes(q)
        || (digits.length >= 3 && c.phone.replace(/\D/g, '').includes(digits)))
      .sort(sorter);
  }, [customers, query, sort, filter]);

  const totals = useMemo(() => visible.reduce((t, c) => ({
    orders: t.orders + c.totalOrders,
    spent: t.spent + c.totalSpent,
    buyers: t.buyers + (c.totalOrders > 0 ? 1 : 0),
  }), { orders: 0, spent: 0, buyers: 0 }), [visible]);

  const handleExport = () => {
    if (!visible.length) {
      toast.info('No customers to export');
      return;
    }
    downloadCsv(visible);
    toast.success(`Exported ${visible.length} customer${visible.length === 1 ? '' : 's'}`);
  };

  if (loading && customers.length === 0) {
    return (
      <div className="customers">
        <div className="page-header">
          <div>
            <h1 className="page-title">Customers</h1>
            <p className="page-subtitle">Loading customers…</p>
          </div>
        </div>
        <TableSkeleton rows={6} columns="1.6fr 1.2fr 1fr 1fr 1fr 1fr" avatar={false} />
      </div>
    );
  }

  if (error && customers.length === 0) {
    return (
      <div className="customers">
        <div className="card">
          <EmptyState
            error
            icon={<FaUsers />}
            title="Couldn't load customers"
            text={error}
            action={<button className="btn btn-primary" onClick={load}>Try again</button>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="customers">
      <div className="page-header">
        <div className="customers-title">
          <h1 className="page-title">Customers</h1>
          <span className="count-chip">{visible.length} of {customers.length}</span>
        </div>
        <div className="customers-actions">
          <button type="button" className="btn btn-secondary" onClick={load} disabled={loading} aria-label="Refresh customers">
            <FaSyncAlt className={loading ? 'spin' : ''} aria-hidden="true" /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <FaFileCsv aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      <div className="customers-summary">
        <div className="card cs-stat"><span>Customers shown</span><strong>{visible.length}</strong></div>
        <div className="card cs-stat"><span>Have ordered</span><strong>{totals.buyers}</strong></div>
        <div className="card cs-stat"><span>Orders</span><strong>{totals.orders}</strong></div>
        <div className="card cs-stat"><span>Total spent</span><strong>{formatINR(totals.spent)}</strong></div>
      </div>

      <div className="card customers-toolbar">
        <div className="cs-search">
          <FaSearch className="cs-search-icon" aria-hidden="true" />
          <input
            className="input"
            type="search"
            placeholder="Search name, email, phone or city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search customers"
          />
          {query && (
            <button type="button" className="cs-clear" onClick={() => setQuery('')} aria-label="Clear search">
              <FaTimes />
            </button>
          )}
        </div>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter customers">
          {FILTERS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
        </select>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort customers">
          {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>

      <div className={`card customers-card ${loading ? 'is-refreshing' : ''}`} aria-busy={loading}>
        {visible.length === 0 ? (
          <EmptyState
            icon={<FaUsers />}
            title={customers.length === 0 ? 'No customers yet' : 'No matching customers'}
            text={customers.length === 0 ? 'Customers appear here after they sign up on the store.' : 'Try a different search or filter.'}
          />
        ) : (
          <div className="cs-table-wrap">
            <table className="cs-table">
              <thead>
                <tr>
                  <th scope="col">Customer</th>
                  <th scope="col">Phone</th>
                  <th scope="col" className="num">Produce</th>
                  <th scope="col" className="num">Tiffins</th>
                  <th scope="col" className="num">Total spent</th>
                  <th scope="col">Last order</th>
                  <th scope="col">Joined</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((c) => (
                  <tr key={c._id}>
                    <td data-label="Customer">
                      <div className="cs-person">
                        <span className="cs-avatar" aria-hidden="true">{(c.name || c.email || '?').charAt(0).toUpperCase()}</span>
                        <div>
                          <strong>{c.name || '—'}</strong>
                          <a href={`mailto:${c.email}`}>{c.email}</a>
                          {c.city && <small>{c.city}</small>}
                        </div>
                      </div>
                    </td>
                    <td data-label="Phone">{c.phone ? <a href={`tel:${c.phone}`}>{c.phone}</a> : '—'}</td>
                    <td data-label="Produce" className="num">
                      {c.produceOrders} <small>{c.produceOrders ? formatINR(c.produceSpent) : ''}</small>
                    </td>
                    <td data-label="Tiffins" className="num">
                      {c.tiffinOrders} <small>{c.tiffinOrders ? formatINR(c.tiffinSpent) : ''}</small>
                    </td>
                    <td data-label="Total spent" className="num">
                      <strong>{formatINR(c.totalSpent)}</strong>
                      <small>{c.totalOrders} order{c.totalOrders === 1 ? '' : 's'}</small>
                    </td>
                    <td data-label="Last order">{fmtDate(c.lastOrderAt)}</td>
                    <td data-label="Joined">{fmtDate(c.joinedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="cs-note">Order counts and spend exclude cancelled and payment-failed orders.</p>
    </div>
  );
};

export default Customers;
