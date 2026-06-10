import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const EMPTY = { vehicle: "", labor_charge: "" };

const Invoices = () => {
  const [vehicles, setVehicles] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [formData, setFormData] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchVehicles(); fetchInvoices(); }, []);

  const fetchVehicles = async () => {
    try { const res = await api.get("vehicles/"); setVehicles(res.data); }
    catch { toast.error("Failed to load vehicles"); }
  };

  const fetchInvoices = async () => {
    try { const res = await api.get("invoices/"); setInvoices(res.data); }
    catch { toast.error("Failed to load invoices"); }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`invoices/${editingId}/`, formData);
        toast.success("Invoice updated");
        setEditingId(null);
      } else {
        await api.post("invoices/", formData);
        toast.success("Invoice generated");
      }
      setFormData(EMPTY);
      fetchInvoices();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (inv) => {
    setEditingId(inv.id);
    setFormData({ vehicle: inv.vehicle, labor_charge: inv.labor_charge });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this invoice?")) return;
    try {
      await api.delete(`invoices/${id}/`);
      toast.success("Invoice deleted");
      fetchInvoices();
    } catch { toast.error("Failed to delete"); }
  };

  const payInvoice = async (id) => {
    try {
      await api.post(`invoices/${id}/pay/`);
      toast.success("Payment recorded");
      fetchInvoices();
    } catch { toast.error("Payment failed"); }
  };

  const filtered = invoices.filter(
    (inv) => (inv.vehicle_number || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h4 className="page-title">Invoices</h4>

      {/* Form */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">{editingId ? "Edit Invoice" : "Generate Invoice"}</h5>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="field-label">Vehicle</label>
              <select className="form-control" name="vehicle" value={formData.vehicle} onChange={handleChange} required>
                <option value="">Select Vehicle</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.vehicle_number}</option>)}
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Labor Charge (₹)</label>
              <input type="number" className="form-control" name="labor_charge" placeholder="0.00" min="0" step="0.01" value={formData.labor_charge} onChange={handleChange} />
            </div>
          </div>
          <button className="btn btn-success me-2">
            {editingId ? "Update Invoice" : "Generate Invoice"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={() => { setEditingId(null); setFormData(EMPTY); }}>
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">All Invoices</h5>
          <input
            className="form-control table-search"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <table className="table table-bordered table-hover">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Vehicle</th>
              <th>Subtotal</th>
              <th>Labor</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.id}</td>
                <td>{inv.vehicle_number}</td>
                <td>₹{inv.subtotal}</td>
                <td>₹{inv.labor_charge}</td>
                <td><strong>₹{inv.total_amount}</strong></td>
                <td>
                  <span className={inv.payment_status === "PAID" ? "badge-paid" : "badge-pending"}>
                    {inv.payment_status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(inv)}>Edit</button>
                  {inv.payment_status === "PENDING" && (
                    <button className="btn btn-success btn-sm me-2" onClick={() => payInvoice(inv.id)}>Pay</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(inv.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center text-muted">No invoices found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Invoices;
