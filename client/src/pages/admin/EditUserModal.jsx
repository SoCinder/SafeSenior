export default function EditUserModal({ editingUser, editForm, setEditForm, onSave, onClose }) {
  if (!editingUser) return null;

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Edit User Profile</h2>

        <label>Full Name</label>
        <input
          type="text"
          value={editForm.fullName}
          onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
        />

        <label>Email</label>
        <input
          type="email"
          value={editForm.email}
          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
        />

        <label>Phone</label>
        <input
          type="text"
          value={editForm.phone}
          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
        />

        <label>Emergency Contact Name</label>
        <input
          type="text"
          value={editForm.emergencyContactName}
          onChange={(e) => setEditForm({ ...editForm, emergencyContactName: e.target.value })}
        />

        <label>Emergency Contact Phone</label>
        <input
          type="text"
          value={editForm.emergencyContactPhone}
          onChange={(e) => setEditForm({ ...editForm, emergencyContactPhone: e.target.value })}
        />

        <label>Role</label>
        <select
          value={editForm.role}
          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
        >
          <option value="Senior">Senior</option>
          <option value="Caregiver">Caregiver</option>
          <option value="Admin">Admin</option>
        </select>

        <label>Status</label>
        <select
          value={editForm.isActive ? "active" : "inactive"}
          onChange={(e) => setEditForm({ ...editForm, isActive: e.target.value === "active" })}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <div className="admin-modal-actions">
          <button className="admin-modal-save" onClick={onSave}>Save Changes</button>
          <button className="admin-modal-cancel" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
