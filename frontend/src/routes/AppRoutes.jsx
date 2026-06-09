import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "../pages/Dashboard";
import Components from "../pages/Components";
import Vehicles from "../pages/Vehicles";
import Issues from "../pages/Issues";
import RepairItems from "../pages/RepairItems";
import Invoices from "../pages/Invoices";
import Revenue from "../pages/Revenue";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" />} />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/components" element={<Components />} />
      <Route path="/vehicles" element={<Vehicles />} />
      <Route path="/issues" element={<Issues />} />
      <Route path="/repair-items" element={<RepairItems />} />
      <Route path="/invoices" element={<Invoices />} />
      <Route path="/revenue" element={<Revenue />} />
    </Routes>
  );
};

export default AppRoutes;