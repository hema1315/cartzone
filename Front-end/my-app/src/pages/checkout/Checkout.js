import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import "./checkout.css";

function Checkout() {
  const history = useHistory();
  const token = localStorage.getItem("token");
  const userId = localStorage.user
    ? JSON.parse(localStorage.user).data.user.id
    : "";

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    shippingAddress1: "",
    shippingAddress2: "",
    city: "",
    zip: "",
    country: "",
    phone: "",
  });

  useEffect(() => {
    async function fetchCart() {
      try {
        let res = await fetch(`http://localhost:3000/api/v1/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        let data = await res.json();
        let cart = data.data.user.cart;

        const itemsWithDetails = await Promise.all(
          cart.map(async (cartItem) => {
            let productRes = await fetch(
              `http://localhost:3000/api/v1/products/${cartItem.product}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            let productData = await productRes.json();
            let product = productData.data.Product;
            return {
              product: cartItem.product,
              qty: cartItem.quantity,
              name: product.name,
              price: product.price,
              image: product.image,
            };
          })
        );
        setCartItems(itemsWithDetails);
      } catch (err) {
        console.error(err);
      }
    }

    if (userId) fetchCart();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const total = subtotal;

  async function placeOrder() {
    if (
      !form.shippingAddress1 ||
      !form.city ||
      !form.country ||
      !form.phone ||
      !form.zip
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const orderItems = cartItems.map((item) => ({
        product: item.product,
        quantity: item.qty,
      }));

      let orderRes = await fetch(`http://localhost:3000/api/v1/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderItems,
          shippingAddress1: form.shippingAddress1,
          shippingAddress2: form.shippingAddress2,
          city: form.city,
          zip: form.zip,
          country: form.country,
          phone: form.phone,
          user: userId,
        }),
      });

      if (!orderRes.ok) {
        setError("Failed to place order, please try again");
        setLoading(false);
        return;
      }

      await fetch(`http://localhost:3000/api/v1/users/cart/clear/${userId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });

      window.dispatchEvent(new Event("cartChange"));
      history.push(`/profile/${userId}`);
    } catch (err) {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="checkout-page">
      <div className="checkout-heading">
        <h2>Checkout</h2>
        <p>Fill in your shipping details to complete your order</p>
      </div>

      <div className="checkout-layout">
        <div>
          {error && <div className="checkout-error">{error}</div>}

          <div className="checkout-card">
            <p className="checkout-card-title">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Shipping Information
            </p>

            <div className="checkout-form">
              <div className="form-field">
                <label>Address Line 1</label>
                <input
                  name="shippingAddress1"
                  value={form.shippingAddress1}
                  onChange={handleChange}
                  placeholder="123 Main St"
                />
              </div>
              <div className="form-field">
                <label>
                  Address Line 2{" "}
                  <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                    (optional)
                  </span>
                </label>
                <input
                  name="shippingAddress2"
                  value={form.shippingAddress2}
                  onChange={handleChange}
                  placeholder="Apt, floor, etc."
                />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Cairo"
                  />
                </div>
                <div className="form-field">
                  <label>ZIP Code</label>
                  <input
                    name="zip"
                    value={form.zip}
                    onChange={handleChange}
                    placeholder="12345"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>Country</label>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    placeholder="Egypt"
                  />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+20 100 000 0000"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <p className="summary-card-title">Order Summary</p>

          <div className="summary-items">
            {cartItems.map((item) => (
              <div key={item.product} className="summary-item">
                <img
                  src={item.image}
                  alt={item.name}
                  className="summary-item-img"
                />
                <div className="summary-item-info">
                  <p className="summary-item-name">{item.name}</p>
                  <p className="summary-item-qty">Qty: {item.qty}</p>
                </div>
                <span className="summary-item-price">
                  ${(item.price * item.qty).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <hr className="summary-divider" />
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toLocaleString()}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>

          <div className="summary-total">
            <span className="total-label">Total</span>
            <span className="total-amount">${total.toLocaleString()}</span>
          </div>

          <button
            className="btn-place-order"
            onClick={placeOrder}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" /> Placing Order...
              </>
            ) : (
              <>Place Order →</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
