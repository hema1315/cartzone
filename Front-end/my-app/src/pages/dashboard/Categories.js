import React, { useState, useEffect } from "react";
import { api } from "./dashboardApi";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newForm, setNewForm] = useState({ name: "", color: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", color: "" });

  useEffect(() => {
    api.getCategories().then((c) => { setCategories(c); setLoading(false); });
  }, []);

  async function handleAdd() {
    if (!newForm.name.trim()) return;
    const res = await api.addCategory(newForm.name, newForm.color);
    const data = await res.json();
    if (data?.data?.newCategory) {
      setCategories((prev) => [...prev, data.data.newCategory]);
      setNewForm({ name: "", color: "" });
    }
  }

  async function handleUpdate(id) {
    const res = await api.updateCategory(id, editForm.name, editForm.color);
    const data = await res.json();
    if (data?.data?.updateOne) {
      setCategories((prev) => prev.map((c) => (c._id === id ? data.data.updateOne : c)));
      setEditingId(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this category?")) return;
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c._id !== id));
  }

  if (loading) return <div className="dash-loading">Loading...</div>;

  return (
    <div className="section-card">
      <p className="section-title">Categories ({categories.length})</p>

      <div className="add-inline">
        <input
          className="form-input"
          placeholder="Category name"
          value={newForm.name}
          onChange={(e) => setNewForm((p) => ({ ...p, name: e.target.value }))}
        />
        <input
          className="form-input color-input"
          type="color"
          value={newForm.color || "#f59e0b"}
          onChange={(e) => setNewForm((p) => ({ ...p, color: e.target.value }))}
        />
        <button className="btn-add" onClick={handleAdd}>Add</button>
      </div>

      <div className="cat-scroll">
        {categories.map((cat) => (
          <div key={cat._id} className="cat-row">
            {editingId === cat._id ? (
              <>
                <input
                  className="form-input"
                  value={editForm.name}
                  onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                />
                <input
                  className="form-input color-input"
                  type="color"
                  value={editForm.color || "#f59e0b"}
                  onChange={(e) => setEditForm((p) => ({ ...p, color: e.target.value }))}
                />
                <button className="btn-save-form" onClick={() => handleUpdate(cat._id)}>Save</button>
                <button className="btn-del-row" onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span className="cat-color-dot" style={{ background: cat.color || "#f59e0b" }} />
                <span className="cat-name">{cat.name}</span>
                <button className="btn-edit-row" onClick={() => { setEditingId(cat._id); setEditForm({ name: cat.name, color: cat.color || "" }); }}>Edit</button>
                <button className="btn-del-row" onClick={() => handleDelete(cat._id)}>Delete</button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Categories;
