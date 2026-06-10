import { useEffect, useState } from "react";
import {
  FaCogs, FaCar, FaExclamationTriangle,
  FaWrench, FaFileInvoiceDollar, FaMoneyBillWave,
} from "react-icons/fa";
import api from "../services/api";

const CARDS = [
  { key: "components", label: "Components",   icon: <FaCogs />,                color: "stat-blue"    },
  { key: "vehicles",   label: "Vehicles",     icon: <FaCar />,                 color: "stat-green"   },
  { key: "issues",     label: "Issues",       icon: <FaExclamationTriangle />, color: "stat-orange"  },
  { key: "repairs",    label: "Repair Items", icon: <FaWrench />,              color: "stat-purple"  },
  { key: "invoices",   label: "Invoices",     icon: <FaFileInvoiceDollar />,   color: "stat-red"     },
  { key: "revenue",    label: "Revenue (₹)",  icon: <FaMoneyBillWave />,       color: "stat-emerald" },
];

const Dashboard = () => {
  const [stats, setStats] = useState({
    components: 0, vehicles: 0, repairs: 0,
    issues: 0, invoices: 0, revenue: 0,
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [components, vehicles, repairs, issues, invoices, revenue] =
        await Promise.all([
          api.get("components/"),
          api.get("vehicles/"),
          api.get("repair-items/"),
          api.get("issues/"),
          api.get("invoices/"),
          api.get("revenue/"),
        ]);
      setStats({
        components: components.data.length,
        vehicles:   vehicles.data.length,
        repairs:    repairs.data.length,
        issues:     issues.data.length,
        invoices:   invoices.data.length,
        revenue:    revenue.data.yearly,
      });
    } catch {
      /* stays at 0 */
    }
  };

  return (
    <div>
      <h4 className="page-title">Dashboard</h4>
      <p className="page-subtitle">Overview of your service center</p>

      <div className="row g-3">
        {CARDS.map((c) => (
          <div key={c.key} className="col-md-4 col-sm-6">
            <div className={`stat-card ${c.color}`}>
              <div className="stat-card-icon">{c.icon}</div>
              <div>
                <div className="stat-card-label">{c.label}</div>
                <div className="stat-card-value">{stats[c.key]}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
