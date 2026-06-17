import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import "./productDet.css";

import { AiOutlineStar, AiFillStar } from "react-icons/ai";
import { IoCartOutline } from "react-icons/io5";

const ProductDet = () => {
  const [product, setProduct] = useState(null);
  let userId = localStorage.user
    ? JSON.parse(localStorage.user).data.user.id
    : "";
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:3000/api/v1/products/${id}`);
        const data = await res.json();
        const p = data.data.Product;
        setProduct(p);
        setActiveImg(p.image);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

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

  if (loading) {
    return (
      <div
        className="pd-wrapper"
        style={{ paddingTop: 80, textAlign: "center", color: "var(--muted)" }}
      >
        Loading…
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="pd-wrapper"
        style={{ paddingTop: 80, textAlign: "center", color: "var(--muted)" }}
      >
        Product not found.
      </div>
    );
  }

  const extraImages = (product.images || []).filter(
    (img) => img !== product.image
  );

  return (
    <div className="pd-wrapper">
      <div className="pd-grid">
        <div className="pd-gallery">
          <div className="pd-main-img-wrap">
            {product.isFeatured && (
              <span className="pd-featured-badge">Featured</span>
            )}
            <img src={activeImg} alt={product.name} />
          </div>

          {extraImages.length > 0 && (
            <div className="pd-thumbs">
              {extraImages.map((img, i) => (
                <div
                  key={i}
                  className={`pd-thumb ${activeImg === img ? "active" : ""}`}
                  onClick={() => setActiveImg(img)}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pd-info">
          {product.category?.name && (
            <p className="pd-category">{product.category.name}</p>
          )}

          <h1 className="pd-name">{product.name}</h1>

          {/* Stars */}
          <div className="pd-rating">
            <div className="pd-stars">
              {[1, 2, 3, 4, 5].map((s) => (
                <AiFillStar key={s} filled={s <= Math.round(product.rating)} />
              ))}
            </div>
            <span className="pd-rating-count">
              {product.rating}.0 · {product.numReviews?.toLocaleString()}{" "}
              reviews
            </span>
          </div>

          <div className="pd-divider" />

          {/* Price */}
          <p className="pd-price">
            <sup>$</sup>
            {product.price}
          </p>

          {/* Brand & Stock */}
          <div className="pd-brand-stock">
            <span>
              Brand: <strong>{product.brand}</strong>
            </span>
            <span>
              {product.countInStock > 0 ? (
                <span className="pd-stock-in">
                  ✓ In Stock ({product.countInStock})
                </span>
              ) : (
                <span className="pd-stock-out">✗ Out of Stock</span>
              )}
            </span>
          </div>

          <div className="pd-divider" />

          {/* Description */}
          <p className="pd-desc-label">Description</p>
          <p className="pd-desc">{product.description}</p>
          {product.richDescription && (
            <p className="pd-rich-desc">{product.richDescription}</p>
          )}

          {/* Actions */}
          <div className="pd-actions">
            <button
              className="pd-btn-cart"
              disabled={product.countInStock === 0}
              onClick={() => {
                addToCart(product.id);
              }}
            >
              <IoCartOutline className="cart_svg" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDet;
