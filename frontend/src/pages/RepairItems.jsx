import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const EMPTY = { issue: "", component: "", action_type: "NEW", quantity: 1 };

const RepairItems = () => {
  const [issues, setIssues]         = useState([]);
  const [components, setComponents] = useState([]);
  const [repairItems, setRepairItems] = useState([]);
  const [formData, setFormData]     = useState(EMPTY);
  const [editingId, setEditingId]   = useState(null);
  const [search, setSearch]         = useState("");

  useEffect(() => { fetchIssues(); fetchComponents(); fetchRepairItems(); }, []);

  const fetchIssues = async () => {
    try { const res = await api.get("issues/"); setIssues(res.data); }
    catch { toast.error("Failed to load issues"); }
  };

  const fetchComponents = async () => {
    try { const res = await api.get("components/"); setComponents(res.data); }
    catch { toast.error("Failed to load components"); }
  };

  const fetchRepairItems = async () => {
    try { const res = await api.get("repair-items/"); setRepairItems(res.data); }
    catch { toast.error("Failed to load repair items"); }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`repair-items/${editingId}/`, formData);
        toast.success("Repair item updated");
        setEditingId(null);
      } else {
        await api.post("repair-items/", formData);
        toast.success("Repair item added");
      }
      setFormData(EMPTY);
      fetchRepairItems();
    } catch { toast.error("Operation failed"); }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({ issue: item.issue, component: item.component, action_type: item.action_type, quantity: item.quantity });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this repair item?")) return;
    try {
      await api.delete(`repair-items/${id}/`);
      toast.success("Repair item deleted");
      fetchRepairItems();
    } catch { toast.error("Failed to delete"); }
  };

  const filtered = repairItems.filter(
    (r) => (r.issue_title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h4 className="page-title">Repair Items</h4>

      {/* Form */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">{editingId ? "Edit Repair Item" : "Add Repair Item"}</h5>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="field-label">Issue</label>
              <select className="form-control" name="issue" value={formData.issue} onChange={handleChange} required>
                <option value="">Select Issue</option>
                {issues.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Component</label>
              <select className="form-control" name="component" value={formData.component} onChange={handleChange} required>
                <option value="">Select Component</option>
                {components.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Action Type</label>
              <select className="form-control" name="action_type" value={formData.action_type} onChange={handleChange}>
                <option value="NEW">NEW</option>
                <option value="REPAIR">REPAIR</option>
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="field-label">Quantity</label>
              <input type="number" min="1" className="form-control" name="quantity" value={formData.quantity} onChange={handleChange} />
            </div>
          </div>
          <button className="btn btn-primary me-2">
            {editingId ? "Update Repair Item" : "Save Repair Item"}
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
          <h5 className="mb-0">All Repair Items</h5>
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
              <th>Issue</th>
              <th>Component</th>
              <th>Action</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.issue_title}</td>
                <td>{item.component_name}</td>
                <td>
                  <span className={item.action_type === "NEW" ? "badge-new" : "badge-repair"}>
                    {item.action_type}
                  </span>
                </td>
                <td>{item.quantity}</td>
                <td>
                  <button className="btn btn-warning btn-sm me-2" onClick={() => handleEdit(item)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted">No repair items found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RepairItems;
