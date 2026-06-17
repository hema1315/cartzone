import React, { useState, useEffect } from "react";
import { fetchStats, api } from "./dashboardApi";
import StatusBadge from "./components/StatusBadge";
import ScrollSection from "./components/ScrollSection";

function Overview() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    Promise.all([fetchStats(), api.getRecentOrders()]).then(([s, o]) => {
      setStats(s);
      setOrders(o);
      setLoading(false);
    });
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setUpdatingId(orderId);
    await api.updateOrderStatus(orderId, newStatus);
    setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)));
    setUpdatingId(null);
  }

  if (loading) return <div className="dash-loading">Loading...</div>;

  const statCards = [
    { label: "Total Orders", value: stats.orders },
    { label: "Total Users", value: stats.users},
    { label: "Total Products", value: stats.products },
    { label: "Total Sales", value: `$${stats.sales.toLocaleString()}`},
  ];

  return (
    <div>
      <div className="stat-grid">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <span className="stat-icon">{s.icon}</span>
            <div>
              <p className="stat-val">{s.value}</p>
              <p className="stat-lbl">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <ScrollSection title="Recent Orders">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td className="order-id">#{order._id.slice(-6)}</td>
                <td>{order.user?.name ?? "—"}</td>
                <td>{new Date(order.dateOrdered).toLocaleDateString()}</td>
                <td>${order.totalPrice.toLocaleString()}</td>
                <td><StatusBadge status={order.status} /></td>
                <td>
                  <select
                    className="status-select"
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  >
                    {["Pending", "Shipped", "Delivered", "Cancelled"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollSection>
    </div>
  );
}

export default Overview;
