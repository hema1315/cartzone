import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./cart.css";

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  let userId = localStorage.user
    ? JSON.parse(localStorage.user).data.user.id
    : "";

  const token = localStorage.getItem("token");

  useEffect(() => {
    async function ShowCart() {
      try {
        let res = await fetch(`http://localhost:3000/api/v1/users/${userId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        let data = await res.json();
        let cart = data.data.user.cart;

        const itemsWithDetails = await Promise.all(
          cart.map(async (cartItem) => {
            let productRes = await fetch(
              `http://localhost:3000/api/v1/products/${cartItem.product}`,
              {
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
              }
            );
            let productData = await productRes.json();
            let product = productData.data.Product;

            return {
              cartId: cartItem._id,
              product: cartItem.product,
              qty: cartItem.quantity,
              name: product.name,
              price: product.price,
              image: product.image,
              brand: product.brand,
            };
          })
        );

        setCartItems(itemsWithDetails);
      } catch (err) {
        console.error("Error fetching cart:", err);
      } finally {
        setLoading(false);
      }
    }

    if (userId) ShowCart();
  }, []);

  async function increaseQty(productId) {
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
      body: JSON.stringify({ product: productId }),
    });
    let data = await res.json();
    if (res.ok) {
      setCartItems((prev) =>
        prev.map((item) =>
          item.product === productId ? { ...item, qty: item.qty + 1 } : item
        )
      );
      window.dispatchEvent(new Event("cartChange"));
    }
  }

  async function decreaseQty(productId) {
    let res = await fetch(
      `http://localhost:3000/api/v1/users/cart/delone/${userId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ product: productId }),
      }
    );

    if (res.ok) {
      setCartItems((prev) => {
        const item = prev.find((i) => i.product === productId);
        if (item.qty <= 1) {
          return prev.filter((i) => i.product !== productId);
        }
        return prev.map((i) =>
          i.product === productId ? { ...item, qty: item.qty - 1 } : i
        );
      });
      window.dispatchEvent(new Event("cartChange"));
    }
  }

  async function removeItem(productId) {
    let res = await fetch(
      `http://localhost:3000/api/v1/users/cart/del/${userId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ product: productId }),
      }
    );
    if (res.ok) {
      setCartItems((prev) => prev.filter((item) => item.product !== productId));
      window.dispatchEvent(new Event("cartChange"));
    }
  }

  async function clearAll() {
    let res = await fetch(
      `http://localhost:3000/api/v1/users/cart/clear/${userId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    if (res.ok) {
      setCartItems([]);
    }
    window.dispatchEvent(new Event("cartChange"));
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const discount = 0;
  const total = subtotal - discount;

  if (loading) return <div className="cart-page">Loading...</div>;

  return (
    <div className="cart-page">
      <div className="cart-header">
        <div className="cart-title">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          My Cart
          <span className="cart-count">{cartItems.length}</span>
        </div>
        {cartItems.length > 0 && (
          <button className="clear-btn" onClick={clearAll}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
            Clear all
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <p>Your cart is empty</p>
          <Link to="/products" className="btn-shop">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {[...cartItems].reverse().map((item) => (
              <div key={item.product} className="cart-card">
                <Link to={`/product/${item.product}`} className="cart-img">
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      borderRadius: "10px",
                    }}
                  />
                </Link>
                <div className="cart-info">
                  <Link
                    to={`/product/${item.product}`}
                    className="cart-item-name"
                  >
                    {item.name}
                  </Link>
                  <p className="cart-item-sub">{item.brand}</p>
                  <div className="qty-wrap">
                    <button
                      className="qty-btn"
                      onClick={() => decreaseQty(item.product)}
                      aria-label="decrease"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                    <span className="qty-num">{item.qty}</span>
                    <button
                      className="qty-btn"
                      onClick={() => increaseQty(item.product)}
                      aria-label="increase"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="cart-right">
                  <span className="cart-price">
                    ${(item.price * item.qty).toLocaleString()}
                  </span>
                  <button
                    className="cart-remove"
                    onClick={() => removeItem(item.product)}
                    aria-label="remove"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      <path d="M10 11v6M14 11v6" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="summary-card">
            <p className="summary-title">Order Summary</p>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Discount</span>
              <span className="discount-val">- ${discount}</span>
            </div>
            <hr className="summary-divider" />
            <div className="summary-total">
              <span className="total-label">Total</span>
              <span className="total-amount">${total.toLocaleString()}</span>
            </div>
            <Link to="/checkout" className="btn-checkout">
              Checkout
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
