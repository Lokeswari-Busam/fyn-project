import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const EMPTY = { name: "", description: "", purchase_price: "", repair_price: "" };

const Components = () => {
  const [components, setComponents] = useState([]);
  const [formData, setFormData]     = useState(EMPTY);
  const [editingId, setEditingId]   = useState(null);
  const [search, setSearch]         = useState("");

  useEffect(() => { fetchComponents(); }, []);

  const fetchComponents = async () => {
    try {
      const res = await api.get("components/");
      setComponents(res.data);
    } catch { toast.error("Failed to load components"); }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`components/${editingId}/`, formData);
        toast.success("Component updated");
        setEditingId(null);
      } else {
        await api.post("components/", formData);
        toast.success("Component added");
      }
      setFormData(EMPTY);
      fetchComponents();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setFormData({ name: c.name, description: c.description, purchase_price: c.purchase_price, repair_price: c.repair_price });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this component?")) return;
    try {
      await api.delete(`components/${id}/`);
      toast.success("Component deleted");
      fetchComponents();
    } catch { toast.error("Failed to delete"); }
  };

  const filtered = components.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h4 className="page-title">Components</h4>

      {/* Form */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">{editingId ? "Edit Component" : "Add Component"}</h5>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="field-label">Component Name</label>
              <input className="form-control" name="name" placeholder="Component name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Description</label>
              <input className="form-control" name="description" placeholder="Description" value={formData.description} onChange={handleChange} />
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Purchase Price (₹)</label>
              <input className="form-control" name="purchase_price" type="number" min="0" step="0.01" placeholder="0.00" value={formData.purchase_price} onChange={handleChange} required />
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Repair Price (₹)</label>
              <input className="form-control" name="repair_price" type="number" min="0" step="0.01" placeholder="0.00" value={formData.repair_price} onChange={handleChange} required />
            </div>
          </div>
          <button className="btn btn-primary me-2">
            {editingId ? "Update Component" : "Save Component"}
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
          <h5 className="mb-0">All Components</h5>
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
              <th>Name</th>
              <th>Description</th>
              <th>Purchase Price</th>
              <th>Repair Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.description || "—"}</td>
                <td>₹{c.purchase_price}</td>
                <td>₹{c.repair_price}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(c)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted">No components found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Components;
