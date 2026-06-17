import React from "react";

import { Route, Redirect } from "react-router-dom";

function AdminRoute({ component: Component, ...rest }) {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))
    : null;
  const isAdmin = user?.data?.user?.isAdmin;

  return (
    <Route
      {...rest}
      render={() => (token && isAdmin ? <Component /> : <Redirect to="/" />)}
    />
  );
}

export default AdminRoute;
