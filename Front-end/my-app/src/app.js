import React, { useEffect } from "react";
import Nav from "./components/Nav/Nav";
import { Switch, Route, Link, BrowserRouter } from "react-router-dom";
import Home from "./pages/Home/Home";
import ProductDet from "./pages/ProdcutDet/ProductDet";
import Featured from "./pages/featured/FeaturedPage";
import AllProducts from "./pages/allProducts/AllProducts";
import Footer from "./components/footer/Footer";
import SignIn from "./pages/signIn/SignIn";
import SignUp from "./pages/signUp/SignUp";
import Profile from "./pages/profile/Profile";
import Cart from "./pages/cart/Cart";
import Checkout from "./pages/checkout/Checkout";
import AdminRoute from "./components/AdminRouts";
import Dashboard from "./pages/dashboard/Dashboard.JS";

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Nav />
        <Route exact path="/" component={Home} />
        <Route exact path="/product/:id" component={ProductDet} />
        <Route exact path="/featured" component={Featured} />
        <Route exact path="/products" component={AllProducts} />
        <Route exact path="/signin" component={SignIn} />
        <Route exact path="/signup" component={SignUp} />
        <Route exact path="/profile/:id" component={Profile} />
        <Route exact path="/cart" component={Cart} />
        <Route exact path="/checkout" component={Checkout} />
        <AdminRoute path="/dashboard" component={Dashboard} />

        <Footer />
      </BrowserRouter>
    </>
  );
}
