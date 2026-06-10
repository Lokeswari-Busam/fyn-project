import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "../pages/Dashboard";
import Components from "../pages/Components";
import Vehicles from "../pages/Vehicles";
import Issues from "../pages/Issues";
import RepairItems from "../pages/RepairItems";
import Invoices from "../pages/Invoices";
import Revenue from "../pages/Revenue";
import Login from "../pages/Login";

const isLoggedIn =
    localStorage.getItem("user");
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />

      <Route path="/dashboard" element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/components" element={isLoggedIn ? <Components /> : <Navigate to="/login" />} />
      <Route path="/vehicles" element={isLoggedIn ? <Vehicles /> : <Navigate to="/login" />} />
      <Route path="/issues" element={isLoggedIn ? <Issues /> : <Navigate to="/login" />} />
      <Route path="/repair-items" element={isLoggedIn ? <RepairItems /> : <Navigate to="/login" />} />
      <Route path="/invoices" element={isLoggedIn ? <Invoices /> : <Navigate to="/login" />} />
      <Route path="/revenue" element={isLoggedIn ? <Revenue /> : <Navigate to="/login" />} />
    </Routes>
  );
};

export default AppRoutes;