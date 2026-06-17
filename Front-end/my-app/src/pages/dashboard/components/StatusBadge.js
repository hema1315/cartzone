import React from "react";

function StatusBadge({ status }) {
  const map = {
    Pending: "badge-pending",
    Shipped: "badge-shipped",
    Delivered: "badge-delivered",
    Cancelled: "badge-cancelled",
  };
  return <span className={`badge ${map[status] ?? "badge-pending"}`}>{status}</span>;
}

export default StatusBadge;
