import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AiOutlineEye } from "react-icons/ai";
import "./allProduct.css";

function AllProducts() {
  const { id: categoryId } = useParams();
  let userId = localStorage.user
    ? JSON.parse(localStorage.user).data.user.id
    : "";
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(categoryId || "all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:3000/api/v1/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data.data.categories))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const url =
      activeCategory === "all"
        ? "http://localhost:3000/api/v1/products"
        : `http://localhost:3000/api/v1/products/category/${activeCategory}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.data.products);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [activeCategory]);

  const handleCategory = (id) => {
    setActiveCategory(id);
  };

  async function addToCart(id) {
    if (!userId) {
      alert("Please sign in first");
      return;
    }
    let res = await fetch(`http://localhost:3000/api/v1/users/cart/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ product: id }),
    });
    let data = await res.json();
    window.dispatchEvent(new Event("cartChange"));
    console.log(data.cart);
  }

  return (
    <div className="ap-page">
      <div className="ap-hero">
        <div className="ap-hero-inner">
          <span className="ap-eyebrow">Browse our collection</span>
          <h1 className="ap-title">Products</h1>
          <p className="ap-subtitle">
            Find exactly what you're looking for across every category
          </p>
        </div>
        <div className="ap-hero-deco" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="ap-body">
        <aside className="ap-sidebar">
          <p className="ap-sidebar-label">Categories</p>
          <ul className="ap-cat-list">
            <li>
              <button
                className={`ap-cat-btn ${
                  activeCategory === "all" ? "active" : ""
                }`}
                onClick={() => handleCategory("all")}
              >
                <span className="ap-cat-dot" />
                All Products
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <button
                  className={`ap-cat-btn ${
                    activeCategory === cat._id ? "active" : ""
                  }`}
                  onClick={() => handleCategory(cat._id)}
                >
                  <span className="ap-cat-dot" />
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>

          <div className="ap-pagination">
            <p className="ap-sidebar-label" style={{ marginBottom: 12 }}>
              Pages
            </p>
            <div className="ap-page-btns">
              <button className="ap-page-btn ap-page-btn--prev" disabled>
                ‹ Prev
              </button>
              <span className="ap-page-current">1</span>
              <button className="ap-page-btn ap-page-btn--next">Next ›</button>
            </div>
          </div>
        </aside>

        <main className="ap-main">
          <div className="ap-grid-header">
            <span className="ap-count">
              {loading
                ? "Loading…"
                : `${products.length} item${products.length !== 1 ? "s" : ""}`}
            </span>
          </div>

          {loading ? (
            <div className="ap-loading">
              <div className="ap-spinner" />
              <p>Loading products…</p>
            </div>
          ) : products.length === 0 ? (
            <div className="ap-empty">
              <p>No products found in this category.</p>
            </div>
          ) : (
            <div className="ap-grid">
              {products.map((product) => (
                <div className="ap-card" key={product.id}>
                  {product.isFeatured && (
                    <span className="ap-badge">Featured</span>
                  )}
                  <div className="ap-card-img">
                    <img src={product.image} alt={product.name} />
                    <Link
                      to={`/product/${product.id}`}
                      className="ap-card-eye"
                      title="View product"
                    >
                      <AiOutlineEye />
                    </Link>
                  </div>
                  <div className="ap-card-info">
                    <div className="ap-card-meta">
                      <span className="ap-card-brand">{product.brand}</span>
                      <span className="ap-card-rating">
                        ★ {product.rating}
                        <small>({product.numReviews})</small>
                      </span>
                    </div>
                    <h3 className="ap-card-name">{product.name}</h3>
                    <p className="ap-card-desc">{product.description}</p>
                    <div className="ap-card-footer">
                      <span className="ap-card-price">${product.price}</span>
                      <button
                        onClick={() => {
                          addToCart(product.id);
                        }}
                        className="ap-card-btn"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AllProducts;
