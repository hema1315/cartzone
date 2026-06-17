import React, { useState } from "react";
import Overview from "./Overview";
import Orders from "./Orders";
import Products from "./Products";
import Users from "./Users";
import Categories from "./Categories";
import "./dashboard.css";

const navItems = [
  { key: "overview", label: "Overview" },
  { key: "orders", label: "Orders" },
  { key: "products", label: "Products" },
  { key: "users", label: "Users" },
  { key: "categories", label: "Categories" },
];

const pages = {
  overview: <Overview />,
  orders: <Orders />,
  products: <Products />,
  users: <Users />,
  categories: <Categories />,
};

function Dashboard() {
  const [active, setActive] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dash-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dash-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <span className="logo-dot" />
          Admin Panel
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${active === item.key ? "nav-active" : ""}`}
              onClick={() => {
                setActive(item.key);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <button
            className="hamburger_dash"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1 className="dash-page-title">
            {navItems.find((n) => n.key === active)?.label}
          </h1>
        </div>
        <div className="dash-content">{pages[active]}</div>
      </main>
    </div>
  );
}

export default Dashboard;
