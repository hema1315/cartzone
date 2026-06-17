import React from "react";
import { Link } from "react-router-dom";
import {
  AiOutlineInstagram,
  AiOutlineTwitter,
  AiFillFacebook,
  AiOutlineYoutube,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineEnvironment,
} from "react-icons/ai";
import "./footer.css";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="ft">

      <div className="ft-main">
        <div className="ft-col ft-col--brand">
          <Link to="/" className="ft-logo">
            CART<span>ZONE</span>
          </Link>
          <p className="ft-tagline">
            Your one-stop destination for everything you love — delivered fast,
            priced right.
          </p>
          <div className="ft-socials">
            <a href="#" aria-label="Instagram"><AiOutlineInstagram /></a>
            <a href="#" aria-label="Twitter"><AiOutlineTwitter /></a>
            <a href="#" aria-label="Facebook"><AiFillFacebook /></a>
            <a href="#" aria-label="YouTube"><AiOutlineYoutube /></a>
          </div>
        </div>

        <div className="ft-col">
          <h4 className="ft-col-title">Shop</h4>
          <ul>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/featured">Featured</Link></li>
            <li><Link to="/products">New Arrivals</Link></li>
            <li><Link to="/products">Best Sellers</Link></li>
            <li><Link to="/products">Deals & Offers</Link></li>
          </ul>
        </div>

        <div className="ft-col">
          <h4 className="ft-col-title">Help</h4>
          <ul>
            <li><Link to="#">FAQ</Link></li>
            <li><Link to="#">Shipping & Returns</Link></li>
            <li><Link to="#">Track My Order</Link></li>
            <li><Link to="#">Payment Methods</Link></li>
            <li><Link to="#">Privacy Policy</Link></li>
          </ul>
        </div>

        <div className="ft-col">
          <h4 className="ft-col-title">Contact Us</h4>
          <ul className="ft-contact">
            <li>
              <AiOutlineEnvironment />
              <span>5 Sharaf eldeen St, Alexandria, Egypt</span>
            </li>
            <li>
              <AiOutlinePhone />
              <span>+20 1220702460</span>
            </li>
            <li>
              <AiOutlineMail />
              <span>hemamahmoud131517.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="ft-bottom">
        <p>© {year} CART<span>ZONE</span>. All rights reserved.</p>
        <div className="ft-bottom-links">
          <Link to="#">Terms</Link>
          <Link to="#">Privacy</Link>
          <Link to="#">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
