import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import api from "../services/api";

const Revenue = () => {
  const [revenue, setRevenue] = useState({ daily: 0, monthly: 0, yearly: 0 });

  useEffect(() => { fetchRevenue(); }, []);

  const fetchRevenue = async () => {
    try {
      const res = await api.get("revenue/");
      setRevenue(res.data);
    } catch { /* stays at 0 */ }
  };

  const chartData = [
    { name: "Daily",   revenue: Number(revenue.daily)   },
    { name: "Monthly", revenue: Number(revenue.monthly) },
    { name: "Yearly",  revenue: Number(revenue.yearly)  },
  ];

  return (
    <div>
      <h4 className="page-title">Revenue</h4>

      {/* Summary cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <div className="text-muted mb-1" style={{ fontSize: 13 }}>Daily Revenue</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#2563eb" }}>₹{revenue.daily}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <div className="text-muted mb-1" style={{ fontSize: 13 }}>Monthly Revenue</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#059669" }}>₹{revenue.monthly}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <div className="text-muted mb-1" style={{ fontSize: 13 }}>Yearly Revenue</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#7c3aed" }}>₹{revenue.yearly}</div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card p-4">
        <h5 className="mb-4">Revenue Overview</h5>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(v) => `₹${v}`} />
            <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Revenue;
