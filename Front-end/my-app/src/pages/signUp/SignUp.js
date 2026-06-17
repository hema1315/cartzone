import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  AiOutlineUser,
  AiOutlineMail,
  AiOutlineLock,
  AiOutlinePhone,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import "../signIn/Auth.css";
import { useHistory } from "react-router-dom";

function SignUp() {
  const [showPass, setShowPass] = useState(false);
  let [signup, setSignup] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const url = "http://localhost:3000/api/v1/users/register";

  const history = useHistory();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      history.push("/");
    }
  }, []);

  async function signUpClick(e) {
    e.preventDefault();
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(signup),
      });
      const data = await res.json();
      console.log(data);
      if (res.ok) {
        setSignup({
          email: "",
          password: "",
        });
        let token = localStorage.setItem("token", data.token);
        let user = localStorage.setItem("user", JSON.stringify(data));
        window.dispatchEvent(new Event("authChange"));
        history.push("/");
      }
    } catch (error) {
      console.error(error.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-inner">
          <Link to="/" className="auth-logo">
            CART<span>ZONE</span>
          </Link>
          <h2 className="auth-left-title">
            Join the zone.
            <br />
            Own the deal.
          </h2>
          <p className="auth-left-sub">Create your free account in seconds.</p>
          <div className="auth-left-deco">
            <span className="deco-ring deco-ring--1" />
            <span className="deco-ring deco-ring--2" />
            <span className="deco-ring deco-ring--3" />
            <span className="deco-dot deco-dot--1" />
            <span className="deco-dot deco-dot--2" />
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Create account</h1>
            <p>
              Start shopping on CART<span>ZONE</span> today
            </p>
          </div>

          <form className="auth-form">
            <div className="auth-field">
              <label>Full Name</label>
              <div className="auth-input-wrap">
                <AiOutlineUser className="auth-input-icon" />
                <input
                  onChange={(e) => {
                    setSignup({
                      email: signup.email,
                      password: signup.password,
                      name: e.target.value,
                      phone: signup.phone,
                    });
                  }}
                  value={signup.name}
                  type="text"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input-wrap">
                <AiOutlineMail className="auth-input-icon" />
                <input
                  onChange={(e) => {
                    setSignup({
                      email: e.target.value,
                      password: signup.password,
                      name: signup.name,
                      phone: signup.phone,
                    });
                  }}
                  value={signup.email}
                  type="email"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Phone Number</label>
              <div className="auth-input-wrap">
                <AiOutlinePhone className="auth-input-icon" />
                <input
                  onChange={(e) => {
                    setSignup({
                      email: signup.email,
                      password: signup.password,
                      name: signup.name,
                      phone: e.target.value,
                    });
                  }}
                  value={signup.phone}
                  type="tel"
                  placeholder="+20 100 000 0000"
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <AiOutlineLock className="auth-input-icon" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  onChange={(e) => {
                    setSignup({
                      email: signup.email,
                      password: e.target.value,
                      name: signup.name,
                      phone: signup.phone,
                    });
                  }}
                  value={signup.password}
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
                </button>
              </div>
            </div>

            <button
              onClick={(e) => {
                signUpClick(e);
              }}
              type="submit"
              className="auth-submit"
            >
              Create Account
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
