import React, { useEffect, useState } from "react";
import "../Nav/nav.css";
import { CiSearch } from "react-icons/ci";
import { Switch, Route, Link, BrowserRouter } from "react-router-dom";
import { IoCartOutline } from "react-icons/io5";
import img from "../../../img/profile.jpg";
import { RxHamburgerMenu } from "react-icons/rx";
import { useHistory } from "react-router-dom";

function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const url = "http://localhost:3000/api/v1/users/login";
  const [profile, setProfile] = useState(img);
  const [cartCount, setCartCount] = useState(0);
  const history = useHistory();
  useEffect(() => {
    const handleAuthChange = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };
    window.addEventListener("authChange", handleAuthChange);
    return () => {
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, []);
  const id = localStorage.user
    ? JSON.parse(localStorage.user)?.data.user.id
    : null;
  useEffect(() => {
    if (!id) return;

    const fetchProfile = async () => {
      let res = await fetch(`http://localhost:3000/api/v1/users/${id}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
        setCartCount(0);
        setProfile(img);
        return;
      }
      let data = await res.json();
      let quantity = await data.data.user.cart.map((p) => {
        return p.quantity;
      });
      let totalCart =
        (await quantity.length) > 0
          ? quantity.reduce((acc, cur) => {
              return acc + cur;
            })
          : 0;
      setCartCount(totalCart);
      if (data.data.user.profileImage !== "") {
        setProfile(data.data.user.profileImage);
      } else {
        setProfile(img);
      }
    };
    fetchProfile();
    window.addEventListener("cartChange", fetchProfile);
    window.addEventListener("profileUpdate", fetchProfile);
    return () => {
      window.removeEventListener("cartChange", fetchProfile);
      window.removeEventListener("profileUpdate", fetchProfile);
    };
  }, [isLoggedIn]);

  useEffect(() => {
    const unlisten = history.listen(() => {
      setMenuOpen(false);
    });
    return () => unlisten();
  }, [history]);
  return (
    <nav>
      <div className="container">
        <div className="left_nav">
          <Link to="/" className="title">
            CART<span className="title_span">ZONE</span>
          </Link>
          <Link to="/products" className="products">
            Products
          </Link>
        </div>
        <div className="input_sea">
          <input type="text" placeholder="Search Products..." />
          <CiSearch className="search_btn" />
        </div>
        <div className="right_div">
          <Link
            to="/cart"
            style={{ display: isLoggedIn ? "inline-flex" : "none" }}
            className="cart_div"
          >
            <IoCartOutline className="cart" />
            <span>{cartCount}</span>
          </Link>
          <div className="log_btn">
            <Link
              style={{ display: isLoggedIn ? "none" : "inline-flex" }}
              to="/signin"
              className="reg"
            >
              Sign In
            </Link>
            <Link
              style={{ display: isLoggedIn ? "none" : "inline-flex" }}
              to="/signup"
              className="log"
            >
              Sign Up
            </Link>
          </div>
          <Link
            style={{ display: isLoggedIn ? "inline-flex" : "none" }}
            to={`/profile/${id}`}
            className="avatar"
          >
            <img src={profile} alt="profile" />
          </Link>
          {isLoggedIn &&
            JSON.parse(localStorage.getItem("user"))?.data?.user?.isAdmin && (
              <Link
                to="/dashboard"
                className="admin-link"
                style={{ display: "inline-flex" }}
              >
                Dashboard
              </Link>
            )}
          <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <RxHamburgerMenu size={24} />
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile_menu ${menuOpen ? "open" : ""}`}>
          <Link to="/products" className="mobile_link">
            Products
          </Link>
          {!isLoggedIn && (
            <Link to="/signin" className="mobile_link">
              Sign In
            </Link>
          )}
          {!isLoggedIn && (
            <Link to="/signup" className="mobile_log">
              Sign Up
            </Link>
          )}
          {isLoggedIn && (
            <Link to={`/profile/${id}`} className="mobile_link">
              My Profile
            </Link>
          )}
          {isLoggedIn &&
            JSON.parse(localStorage.getItem("user"))?.data?.user?.isAdmin && (
              <Link to="/dashboard" className="mobile_link">
                Dashboard
              </Link>
            )}
        </div>
      </div>
    </nav>
  );
}

export default Nav;
