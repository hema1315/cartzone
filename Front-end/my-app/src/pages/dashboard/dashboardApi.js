const token = localStorage.getItem("token");
const BASE = "http://localhost:3000/api/v1";
export const authHeaders = { Authorization: `Bearer ${token}` };
export const jsonHeaders = { ...authHeaders, "Content-Type": "application/json" };

export async function fetchStats() {
  const [ordersCount, usersCount, productsCount, totalSales] = await Promise.all([
    fetch(`${BASE}/orders/get/count`, { headers: authHeaders }).then((r) => r.json()),
    fetch(`${BASE}/users/get/count`, { headers: authHeaders }).then((r) => r.json()),
    fetch(`${BASE}/products/get/count`, { headers: authHeaders }).then((r) => r.json()),
    fetch(`${BASE}/orders/get/totalsales`, { headers: authHeaders }).then((r) => r.json()),
  ]);
  return {
    orders: ordersCount.orderCount ?? 0,
    users: usersCount.usersCount ?? 0,
    products: productsCount.productsCount ?? 0,
    sales: totalSales.TotalSales ?? 0,
  };
}

export const api = {
  getRecentOrders: async () => {
    const r = await fetch(`${BASE}/orders`, { headers: authHeaders });
    const d = await r.json();
    return d?.data?.orders?.slice(0, 8) ?? [];
  },
  getAllOrders: async () => {
    const r = await fetch(`${BASE}/orders`, { headers: authHeaders });
    const d = await r.json();
    return d?.data?.orders ?? [];
  },
  getAllUsers: async () => {
    const r = await fetch(`${BASE}/users`, { headers: authHeaders });
    const d = await r.json();
    return d?.data?.users ?? [];
  },
  getAllProducts: async () => {
    const r = await fetch(`${BASE}/products`, { headers: authHeaders });
    const d = await r.json();
    return d?.data?.products ?? [];
  },
  getCategories: async () => {
    const r = await fetch(`${BASE}/categories`);
    const d = await r.json();
    return d?.data?.categories ?? [];
  },
  updateOrderStatus: (id, status) =>
    fetch(`${BASE}/orders/${id}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({ status }),
    }),
  deleteOrder: (id) => fetch(`${BASE}/orders/${id}`, { method: "DELETE", headers: authHeaders }),
  deleteUser: (id) => fetch(`${BASE}/users/${id}`, { method: "DELETE", headers: authHeaders }),
  deleteProduct: (id) => fetch(`${BASE}/products/${id}`, { method: "DELETE", headers: authHeaders }),
  addProduct: (formData) =>
    fetch(`${BASE}/products`, { method: "POST", headers: authHeaders, body: formData }),
  updateProduct: (id, body) =>
    fetch(`${BASE}/products/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify(body) }),
  addCategory: (name, color) =>
    fetch(`${BASE}/categories`, { method: "POST", headers: jsonHeaders, body: JSON.stringify({ name, color }) }),
  updateCategory: (id, name, color) =>
    fetch(`${BASE}/categories/${id}`, { method: "PUT", headers: jsonHeaders, body: JSON.stringify({ name, color }) }),
  deleteCategory: (id) => fetch(`${BASE}/categories/${id}`, { method: "DELETE", headers: authHeaders }),
};
