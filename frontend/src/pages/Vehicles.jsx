import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const EMPTY = { vehicle_number: "", owner_name: "", vehicle_type: "" };

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [formData, setFormData] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchVehicles(); }, []);

  const fetchVehicles = async () => {
    try {
      const res = await api.get("vehicles/");
      setVehicles(res.data);
    } catch { toast.error("Failed to load vehicles"); }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`vehicles/${editingId}/`, formData);
        toast.success("Vehicle updated");
        setEditingId(null);
      } else {
        await api.post("vehicles/", { ...formData, status: "Pending" });
        toast.success("Vehicle added");
      }
      setFormData(EMPTY);
      fetchVehicles();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (v) => {
    setEditingId(v.id);
    setFormData({ vehicle_number: v.vehicle_number, owner_name: v.owner_name, vehicle_type: v.vehicle_type });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this vehicle?")) return;
    try {
      await api.delete(`vehicles/${id}/`);
      toast.success("Vehicle deleted");
      fetchVehicles();
    } catch { toast.error("Failed to delete"); }
  };

  const filtered = vehicles.filter(
    (v) =>
      v.vehicle_number.toLowerCase().includes(search.toLowerCase()) ||
      v.owner_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h4 className="page-title">Vehicles</h4>

      {/* Form */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">{editingId ? "Edit Vehicle" : "Add Vehicle"}</h5>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="field-label">Vehicle Number</label>
              <input className="form-control" name="vehicle_number" placeholder="e.g. KA-01-AB-1234" value={formData.vehicle_number} onChange={handleChange} required />
            </div>
            <div className="col-md-4 mb-3">
              <label className="field-label">Owner Name</label>
              <input className="form-control" name="owner_name" placeholder="Owner name" value={formData.owner_name} onChange={handleChange} required />
            </div>
            <div className="col-md-4 mb-3">
              <label className="field-label">Vehicle Type</label>
              <input className="form-control" name="vehicle_type" placeholder="e.g. Car, Bike, Truck" value={formData.vehicle_type} onChange={handleChange} required />
            </div>
          </div>
          <button className="btn btn-primary me-2">
            {editingId ? "Update Vehicle" : "Save Vehicle"}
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
          <h5 className="mb-0">All Vehicles</h5>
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
              <th>Vehicle Number</th>
              <th>Owner</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td>
                <td>{v.vehicle_number}</td>
                <td>{v.owner_name}</td>
                <td>{v.vehicle_type}</td>
                <td>
                  <span className={v.status === "Paid" ? "badge-paid" : "badge-pending"}>
                    {v.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(v)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted">No vehicles found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Vehicles;
