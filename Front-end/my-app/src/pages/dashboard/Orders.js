import React, { useState, useEffect } from "react";
import { api } from "./dashboardApi";
import StatusBadge from "./components/StatusBadge";
import ScrollSection from "./components/ScrollSection";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    api.getAllOrders().then((o) => { setOrders(o); setLoading(false); });
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setUpdatingId(orderId);
    await api.updateOrderStatus(orderId, newStatus);
    setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o)));
    setUpdatingId(null);
  }

  async function handleDelete(orderId) {
    if (!window.confirm("Delete this order?")) return;
    await api.deleteOrder(orderId);
    setOrders((prev) => prev.filter((o) => o._id !== orderId));
  }

  if (loading) return <div className="dash-loading">Loading...</div>;

  return (
    <ScrollSection title={`All Orders (${orders.length})`}>
      <table className="dash-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update</th>
            <th></th>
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
              <td>
                <button className="btn-del-row" onClick={() => handleDelete(order._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollSection>
  );
}

export default Orders;
