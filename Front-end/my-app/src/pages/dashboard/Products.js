import React, { useState, useEffect } from "react";
import { api } from "./dashboardApi";
import ScrollSection from "./components/ScrollSection";

const EMPTY = {
  name: "", price: "", description: "", richDescription: "",
  brand: "", countInStock: "", category: "", isFeatured: false, image: null,
};

function ProductForm({ categories, onSave, onCancel, initial = EMPTY, isEdit = false }) {
  const [form, setForm] = useState(initial);

  function handleChange(e) {
    const { name, value, type, checked, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "file" ? files[0] : value,
    }));
  }

  return (
    <div className="add-form">
      <input name="name" placeholder="Product name" value={form.name} onChange={handleChange} className="form-input" />
      <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} className="form-input" />
      <input name="brand" placeholder="Brand" value={form.brand} onChange={handleChange} className="form-input" />
      <input name="countInStock" type="number" placeholder="Count in stock" value={form.countInStock} onChange={handleChange} className="form-input" />
      <input name="description" placeholder="Short description" value={form.description} onChange={handleChange} className="form-input full-span" />
      <input name="richDescription" placeholder="Rich description" value={form.richDescription} onChange={handleChange} className="form-input full-span" />
      <select name="category" value={form.category} onChange={handleChange} className="form-input">
        <option value="">Select category</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>{c.name}</option>
        ))}
      </select>
      <label className="checkbox-label">
        <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} />
        Featured
      </label>
      {!isEdit && (
        <div className="full-span">
          <input type="file" name="image" accept="image/*" onChange={handleChange} className="form-input" />
        </div>
      )}
      <div className="form-actions full-span">
        <button className="btn-save-form" onClick={() => onSave(form)}>
          {isEdit ? "Update Product" : "Save Product"}
        </button>
        <button className="btn-del-row" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    Promise.all([api.getAllProducts(), api.getCategories()]).then(([p, c]) => {
      setProducts(p);
      setCategories(c);
      setLoading(false);
    });
  }, []);

  async function handleAdd(form) {
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== "") formData.append(k, v);
    });
    const res = await api.addProduct(formData);
    const data = await res.json();
    if (data?.data?.newProduct) {
      setProducts((prev) => [data.data.newProduct, ...prev]);
      setShowAddForm(false);
    }
  }

  async function handleUpdate(form) {
    const res = await api.updateProduct(editingProduct._id, {
      name: form.name,
      price: form.price,
      brand: form.brand,
      countInStock: form.countInStock,
      description: form.description,
      richDescription: form.richDescription,
      category: form.category,
      isFeatured: form.isFeatured,
    });
    const data = await res.json();
    if (data?.data?.updateOne) {
      setProducts((prev) => prev.map((p) => (p._id === editingProduct._id ? data.data.updateOne : p)));
      setEditingProduct(null);
    }
  }

  async function handleDelete(productId) {
    if (!window.confirm("Delete this product?")) return;
    await api.deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p._id !== productId));
  }

  if (loading) return <div className="dash-loading">Loading...</div>;

  return (
    <div>
      {showAddForm && (
        <div className="section-card">
          <p className="section-title">Add New Product</p>
          <ProductForm categories={categories} onSave={handleAdd} onCancel={() => setShowAddForm(false)} />
        </div>
      )}

      {editingProduct && (
        <div className="section-card">
          <p className="section-title">Edit: {editingProduct.name}</p>
          <ProductForm
            categories={categories}
            isEdit
            initial={{
              name: editingProduct.name ?? "",
              price: editingProduct.price ?? "",
              brand: editingProduct.brand ?? "",
              countInStock: editingProduct.countInStock ?? "",
              description: editingProduct.description ?? "",
              richDescription: editingProduct.richDescription ?? "",
              category: editingProduct.category?._id ?? "",
              isFeatured: editingProduct.isFeatured ?? false,
              image: null,
            }}
            onSave={handleUpdate}
            onCancel={() => setEditingProduct(null)}
          />
        </div>
      )}

      <ScrollSection
        title={`All Products (${products.length})`}
        action={
          !showAddForm && !editingProduct && (
            <button className="btn-add" onClick={() => setShowAddForm(true)}>+ Add Product</button>
          )
        }
      >
        <table className="dash-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Category</th>
              <th>Featured</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><img src={p.image} alt={p.name} className="product-thumb" /></td>
                <td>{p.name}</td>
                <td>{p.brand ?? "—"}</td>
                <td>${p.price}</td>
                <td>{p.countInStock}</td>
                <td>{p.category?.name ?? "—"}</td>
                <td>
                  <span className={`badge ${p.isFeatured ? "badge-delivered" : "badge-pending"}`}>
                    {p.isFeatured ? "Yes" : "No"}
                  </span>
                </td>
                <td className="action-cell">
                  <button className="btn-edit-row" onClick={() => { setEditingProduct(p); setShowAddForm(false); }}>Edit</button>
                  <button className="btn-del-row" onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollSection>
    </div>
  );
}

export default Products;
