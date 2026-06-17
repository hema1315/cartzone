import React, { useEffect, useState } from "react";
import { Switch, Route, Link, BrowserRouter } from "react-router-dom";
import { AiOutlineEye } from "react-icons/ai";
import "./featured.css";

function Featured() {
  let [Featured, setFeatured] = useState([]);
  let url = "http://localhost:3000/api/v1/products/get/featured/8";
  let userId = localStorage.user
    ? JSON.parse(localStorage.user).data.user.id
    : "";

  useEffect(() => {
    async function getProducts() {
      try {
        let res = await fetch(url);
        let data = await res.json();
        setFeatured(data.featuredProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    }
    getProducts();
  }, []);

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

  let featuredProducts = Featured
    ? Featured.map((product) => {
        return (
          <div className="product-card" key={product.id}>
            <div className="product-img-wrap">
              <img src={product.image} alt={product.name} />
              <Link to={`/product/${product.id}`} className="product-view-btn">
                <AiOutlineEye />
              </Link>
            </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">${product.price}</span>
                <button
                  onClick={() => {
                    addToCart(product.id);
                  }}
                  className="product-btn"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        );
      })
    : "";
  return (
    <div className="featured">
      <div className="container">
        <div className="head_feat">
          <div className="left_feat">
            <h1>Featured Products</h1>
            <p>Discover our latest Featured Products</p>
          </div>
          <Link to="/featured">Show More</Link>
        </div>
        <div className="body_feat">{featuredProducts}</div>
      </div>
    </div>
  );
}

export default Featured;
