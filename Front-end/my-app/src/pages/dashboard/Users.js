import React, { useState, useEffect } from "react";
import { api } from "./dashboardApi";
import ScrollSection from "./components/ScrollSection";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAllUsers().then((u) => { setUsers(u); setLoading(false); });
  }, []);

  async function handleDelete(userId) {
    if (!window.confirm("Delete this user?")) return;
    await api.deleteUser(userId);
    setUsers((prev) => prev.filter((u) => u._id !== userId));
  }

  if (loading) return <div className="dash-loading">Loading...</div>;

  return (
    <ScrollSection title={`All Users (${users.length})`}>
      <table className="dash-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <span className={`badge ${user.isAdmin ? "badge-delivered" : "badge-pending"}`}>
                  {user.isAdmin ? "Admin" : "User"}
                </span>
              </td>
              <td>
                <button className="btn-del-row" onClick={() => handleDelete(user._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollSection>
  );
}

export default Users;
