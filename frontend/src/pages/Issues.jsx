import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const EMPTY = { vehicle: "", title: "", description: "" };

const Issues = () => {
  const [vehicles, setVehicles] = useState([]);
  const [issues, setIssues]     = useState([]);
  const [formData, setFormData] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => { fetchVehicles(); fetchIssues(); }, []);

  const fetchVehicles = async () => {
    try { const res = await api.get("vehicles/"); setVehicles(res.data); }
    catch { toast.error("Failed to load vehicles"); }
  };

  const fetchIssues = async () => {
    try { const res = await api.get("issues/"); setIssues(res.data); }
    catch { toast.error("Failed to load issues"); }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`issues/${editingId}/`, formData);
        toast.success("Issue updated");
        setEditingId(null);
      } else {
        await api.post("issues/", formData);
        toast.success("Issue added");
      }
      setFormData(EMPTY);
      fetchIssues();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (i) => {
    setEditingId(i.id);
    setFormData({ vehicle: i.vehicle, title: i.title, description: i.description });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this issue?")) return;
    try {
      await api.delete(`issues/${id}/`);
      toast.success("Issue deleted");
      fetchIssues();
    } catch { toast.error("Failed to delete"); }
  };

  const vehicleMap = Object.fromEntries(vehicles.map((v) => [v.id, v.vehicle_number]));

  const filtered = issues.filter(
    (i) => i.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h4 className="page-title">Issues</h4>

      {/* Form */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">{editingId ? "Edit Issue" : "Add Issue"}</h5>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="field-label">Vehicle</label>
            <select className="form-control" name="vehicle" value={formData.vehicle} onChange={handleChange} required>
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.vehicle_number}</option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="field-label">Issue Title</label>
            <input className="form-control" name="title" placeholder="Issue title" value={formData.title} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="field-label">Description</label>
            <textarea className="form-control" name="description" placeholder="Description" value={formData.description} onChange={handleChange} required />
          </div>
          <button className="btn btn-primary me-2">
            {editingId ? "Update Issue" : "Save Issue"}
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
          <h5 className="mb-0">All Issues</h5>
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
              <th>Title</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => (
              <tr key={i.id}>
                <td>{i.id}</td>
                <td>{vehicleMap[i.vehicle] || i.vehicle}</td>
                <td>{i.title}</td>
                <td>{i.description}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(i)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(i.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="text-center text-muted">No issues found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Issues;
