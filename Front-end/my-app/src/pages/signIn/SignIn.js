import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AiOutlineMail,
  AiOutlineLock,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import "./Auth.css";
import { useHistory } from "react-router-dom";

function SignIn() {
  const url = "http://localhost:3000/api/v1/users/login";
  let [showPass, setShowPass] = useState(false);
  let [signin, setSignin] = useState({
    email: "",
    password: "",
  });

  const history = useHistory();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      history.push("/");
    }
  }, []);

  async function signInClick(e) {
    e.preventDefault();
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(signin),
      });
      const data = await res.json();
      console.log(data);
      if (res.ok) {
        setSignin({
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
            Shop smarter.
            <br />
            Live better.
          </h2>
          <p className="auth-left-sub">
            Thousands of products waiting for you.
          </p>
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
            <h1>Welcome back</h1>
            <p>
              Sign in to your CART<span>ZONE</span> account
            </p>
          </div>

          <form className="auth-form">
            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input-wrap">
                <AiOutlineMail className="auth-input-icon" />
                <input
                  onChange={(e) => {
                    setSignin({
                      email: e.target.value,
                      password: signin.password,
                    });
                  }}
                  value={signin.email}
                  type="email"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="auth-field">
              <div className="auth-field-row">
                <label>Password</label>
                <a href="#" className="auth-forgot">
                  Forgot password?
                </a>
              </div>
              <div className="auth-input-wrap">
                <AiOutlineLock className="auth-input-icon" />
                <input
                  onChange={(e) => {
                    setSignin({
                      password: e.target.value,
                      email: signin.email,
                    });
                  }}
                  value={signin.password}
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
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
                signInClick(e);
              }}
              type="submit"
              className="auth-submit"
            >
              Sign In
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
