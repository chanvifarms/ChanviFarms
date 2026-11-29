import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  FaRupeeSign, FaShoppingBag, FaChartLine, FaUsers, FaUserPlus, FaClock,
  FaCheckCircle, FaTimesCircle, FaCarrot, FaUtensils, FaSyncAlt,
} from 'react-icons/fa';
import { formatINR, apiError } from '../Tiffins/tiffinUtils';
import { EmptyState, Skeleton } from '../../components/Feedback/Feedback';
import './Dashboard.css';

const url = import.meta.env.VITE_BACKEND_URL;
const RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: 'all', label: 'All time' },
];
const RANGE_KEY = 'adminDashboardRange';

const readRange = () => {
  try {
    const saved = localStorage.getItem(RANGE_KEY);
    return RANGES.some((r) => r.key === saved) ? saved : '30d';
  } catch {
    return '30d';
  }
};

const num = (n) => (Number(n) || 0).toLocaleString('en-IN');
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '0%');

const Kpi = ({ icon, label, value, hint, tone = 'brand' }) => (
  <div className={`card kpi kpi-${tone}`}>
    <span className="kpi-icon" aria-hidden="true">{icon}</span>
    <div className="kpi-body">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  </div>
);
Kpi.propTypes = {
  icon: PropTypes.node,
  label: PropTypes.string.isRequired,
  value: PropTypes.node.isRequired,
  hint: PropTypes.node,
  tone: PropTypes.string,
};

const Row = ({ label, value }) => (
  <div className="split-row">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);
Row.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node.isRequired };

const SplitCard = ({ title, icon, data, to, extra }) => (
  <section className="card split-card">
    <header className="split-head">
      <span className="split-icon" aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      <Link to={to} className="split-link">View orders</Link>
    </header>
    <div className="split-hero">
      <div>
        <span className="kpi-label">Revenue</span>
        <strong>{formatINR(data.revenue)}</strong>
      </div>
      <div>
        <span className="kpi-label">Orders</span>
        <strong>{num(data.orders)}</strong>
      </div>
    </div>
    <div className="split-rows">
      <Row label="Average order value" value={formatINR(data.avgOrderValue)} />
      <Row label="In progress" value={num(data.active)} />
      <Row label="Completed" value={num(data.completed)} />
      <Row label="Cancelled / failed" value={num(data.cancelled)} />
      <Row label="Customers who ordered" value={num(data.customers)} />
      <Row label="Cash / pay later" value={num(data.payment.cod)} />
      <Row label="Paid online" value={num(data.payment.online)} />
      {extra}
    </div>
  </section>
);
SplitCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.node,
  to: PropTypes.string.isRequired,
  extra: PropTypes.node,
  data: PropTypes.shape({
    revenue: PropTypes.number,
    orders: PropTypes.number,
    avgOrderValue: PropTypes.number,
    active: PropTypes.number,
    completed: PropTypes.number,
    cancelled: PropTypes.number,
    customers: PropTypes.number,
    payment: PropTypes.shape({ cod: PropTypes.number, online: PropTypes.number }),
    fulfilment: PropTypes.shape({ pickup: PropTypes.number, delivery: PropTypes.number }),
  }).isRequired,
};

const Dashboard = () => {
  const [range, setRange] = useState(readRange);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (r) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${url}/api/admin/analytics`, { params: { range: r } });
      if (!res.data?.success) throw new Error(res.data?.message || 'Could not load analytics');
      setData(res.data.data);
    } catch (err) {
      setError(apiError(err, 'Could not load analytics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(range);
    try { localStorage.setItem(RANGE_KEY, range); } catch { /* storage unavailable */ }
  }, [range, load]);

  const o = data?.overall;

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Overall analytics for produce and tiffin orders
            {data?.rangeLabel ? ` · ${data.rangeLabel}` : ''}
          </p>
        </div>
        <div className="dash-controls">
          <div className="range-tabs" role="tablist" aria-label="Date range">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={range === r.key}
                className={`range-tab ${range === r.key ? 'is-active' : ''}`}
                onClick={() => setRange(r.key)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-secondary refresh-btn" onClick={() => load(range)} disabled={loading} aria-label="Refresh analytics">
            <FaSyncAlt className={loading ? 'spin' : ''} aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && !data ? (
        <div className="card">
          <EmptyState
            error
            icon={<FaTimesCircle />}
            title="Couldn't load analytics"
            text={error}
            action={<button className="btn btn-primary" onClick={() => load(range)}>Try again</button>}
          />
        </div>
      ) : !data ? (
        <div className="kpi-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card kpi"><Skeleton width="100%" height={64} /></div>
          ))}
        </div>
      ) : (
        <div className={`dash-body ${loading ? 'is-refreshing' : ''}`} aria-busy={loading}>
          {error && <p className="dash-error" role="alert">{error}</p>}

          <div className="kpi-grid">
            <Kpi tone="brand" icon={<FaRupeeSign />} label="Total revenue" value={formatINR(o.revenue)}
              hint={`Produce ${formatINR(data.produce.revenue)} · Tiffins ${formatINR(data.tiffins.revenue)}`} />
            <Kpi tone="info" icon={<FaShoppingBag />} label="Total orders" value={num(o.orders)}
              hint={`Produce ${num(data.produce.orders)} · Tiffins ${num(data.tiffins.orders)}`} />
            <Kpi tone="violet" icon={<FaChartLine />} label="Average order value" value={formatINR(o.avgOrderValue)}
              hint="Revenue ÷ orders" />
            <Kpi tone="teal" icon={<FaUsers />} label="Customers who ordered" value={num(o.payingCustomers)}
              hint={`${num(o.totalCustomers)} registered in total`} />
            <Kpi tone="brand" icon={<FaUserPlus />} label="New sign-ups" value={num(o.newCustomers)}
              hint={data.range === 'all' ? 'All registered customers' : `Joined in ${data.rangeLabel.toLowerCase()}`} />
            <Kpi tone="accent" icon={<FaClock />} label="Orders in progress" value={num(o.active)}
              hint="Pending, confirmed, packing / preparing, out for delivery" />
            <Kpi tone="brand" icon={<FaCheckCircle />} label="Completed orders" value={num(o.completed)}
              hint={`${pct(o.completed, o.orders)} of orders · delivered or picked up`} />
            <Kpi tone="danger" icon={<FaTimesCircle />} label="Cancelled / failed" value={num(o.cancelled)}
              hint="Not counted in revenue" />
          </div>

          <div className="split-grid">
            <SplitCard title="Produce orders" icon={<FaCarrot />} data={data.produce} to="/orders" />
            <SplitCard
              title="Tiffin orders"
              icon={<FaUtensils />}
              data={data.tiffins}
              to="/tiffin-orders"
              extra={(
                <>
                  <Row label="Pickup" value={num(data.tiffins.fulfilment.pickup)} />
                  <Row label="Delivery" value={num(data.tiffins.fulfilment.delivery)} />
                </>
              )}
            />
          </div>

          <p className="dash-note">
            Revenue and order counts exclude cancelled and payment-failed orders.
            {data.from ? ` From ${new Date(data.from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} (IST).` : ''}
            {' '}Updated {new Date(data.generatedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}.
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
