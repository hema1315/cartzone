import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./profile.css";
import { useHistory } from "react-router-dom";
import img from "../../../img/profile.jpg";

function Profile() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("orders");
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { id } = useParams();
  const [userData, setUserData] = useState({
    img: img,
    name: "",
    email: "",
  });
  const [editInputs, setEditInputs] = useState({
    name: userData.name,
    email: userData.email,
    newPassword: "",
    img: userData.img,
  });
  const history = useHistory();

  useEffect(() => {
    const fetchUser = async () => {
      let res = await fetch(`http://localhost:3000/api/v1/users/${id}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
        return;
      }
      let data = await res.json();
      const user = data.data.user;
      setUserData({
        img: user.profileImage !== "" ? user.profileImage : img,
        name: user.name,
        email: user.email,
      });
      setEditInputs({
        name: user.name,
        email: user.email,
        newPassword: "",
        img: user.profileImage !== "" ? user.profileImage : img,
      });
      console.log(user);
    };

    fetchUser();
  }, [isLoggedIn]);

  useEffect(() => {
    const fetchOrders = async () => {
      let res = await fetch(`http://localhost:3000/api/v1/orders/user/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      let data = await res.json();
      setOrders(data?.data?.userOrders || []);
    };

    fetchOrders();
  }, [id]);

  async function updateUser() {
    const formData = new FormData();

    if (editInputs.imgFile) {
      formData.append("profileImage", editInputs.imgFile);
    }

    if (editInputs.name && editInputs.name !== userData.name) {
      formData.append("name", editInputs.name);
    }

    if (editInputs.email && editInputs.email !== userData.email) {
      formData.append("email", editInputs.email);
    }

    if (editInputs.newPassword) {
      formData.append("password", editInputs.newPassword);
    }

    let res = await fetch(`http://localhost:3000/api/v1/users/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData,
    });
    let data = await res.json();
    let user = data?.data?.user;

    if (user) {
      setUserData({
        name: user.name,
        email: user.email,
        img: user.profileImage !== "" ? user.profileImage : img,
      });
      window.dispatchEvent(new Event("profileUpdate"));
    }
    console.log(data);
  }

  function Logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setShowLogoutConfirm(false);
    window.dispatchEvent(new Event("profileUpdate"));
    history.push("/");
  }

  return (
    <div className="profile-page">
      <div className="profile-top-card">
        <div className="profile-avatar">
          <img src={userData.img} alt="profile" />
        </div>
        <div className="profile-info">
          <h1 className="profile-name"> {userData.name}</h1>
          <p className="profile-email">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            {userData.email}
          </p>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          My Orders
        </button>
        <button
          className={`tab-btn ${activeTab === "edit" ? "active" : ""}`}
          onClick={() => setActiveTab("edit")}
        >
          Edit Profile
        </button>
      </div>

      {activeTab === "orders" && (
        <div className="profile-card">
          <div className="orders-summary">
            <div className="summary-stat">
              <span className="stat-number">{orders.length}</span>
              <span className="stat-label">Orders</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number">
                ${orders.reduce((sum, o) => sum + o.totalPrice, 0)}
              </span>
              <span className="stat-label">Total Spent</span>
            </div>
          </div>

          <div className="orders-list">
            {orders.length === 0 ? (
              <p style={{ textAlign: "center", color: "#888" }}>
                No orders yet
              </p>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="order-item">
                  <div className="order-thumb">
                    <img
                      src={order.orderItems[0]?.product?.image}
                      alt="product"
                    />
                  </div>
                  <div className="order-info">
                    <p className="order-name">
                      {order.orderItems
                        .map((item) => item.product?.name)
                        .join(", ")}
                    </p>
                    <p className="order-date">
                      {new Date(order.dateOrdered).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`order-status ${
                      order.status === "Delivered"
                        ? "status-delivered"
                        : "status-pending"
                    }`}
                  >
                    {order.status === "Delivered" ? "Delivered" : "Pending"}
                  </span>
                  <p className="order-price">${order.totalPrice}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "edit" && (
        <div className="profile-card">
          <div className="edit-form">
            <div className="edit-field">
              <label>Profile Picture</label>
              <div className="avatar-upload">
                <img
                  src={editInputs.img}
                  alt="profile"
                  className="avatar-preview"
                />
                <input
                  type="file"
                  accept="image/*"
                  id="avatarInput"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setEditInputs((prev) => ({
                        ...prev,
                        img: URL.createObjectURL(file),
                        imgFile: file,
                      }));
                    }
                  }}
                />
                <label htmlFor="avatarInput" className="btn-upload">
                  Change Photo
                </label>
              </div>
            </div>

            <div className="edit-field">
              <label>Name</label>
              <input
                onChange={(e) => {
                  setEditInputs({ ...editInputs, name: e.target.value });
                }}
                type="text"
                value={editInputs.name}
                placeholder="name"
              />
            </div>
            <div className="edit-field">
              <label>Email</label>
              <input
                type="email"
                value={editInputs.email}
                onChange={(e) => {
                  setEditInputs({ ...editInputs, email: e.target.value });
                }}
                placeholder="email"
              />
            </div>
            <div className="edit-field">
              <label>New Password</label>
              <div className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  value={editInputs.newPassword}
                  onChange={(e) => {
                    setEditInputs({
                      ...editInputs,
                      newPassword: e.target.value,
                    });
                  }}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="password-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <button onClick={updateUser} className="btn-save">
              Save Changes
            </button>
          </div>
        </div>
      )}

      <button onClick={() => setShowLogoutConfirm(true)} className="btn-logout">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Log out
      </button>
      {showLogoutConfirm && (
        <div className="logout-overlay">
          <div className="logout-confirm-box">
            <div className="logout-icon-wrap">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </div>
            <h2>Log Out</h2>
            <p>Are you sure you want to log out of your account?</p>
            <div className="logout-confirm-btns">
              <button className="btn-confirm-yes" onClick={Logout}>
                Yes, Log Out
              </button>
              <button
                className="btn-confirm-cancel"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
