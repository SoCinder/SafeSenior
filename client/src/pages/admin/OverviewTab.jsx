export default function OverviewTab({ stats }) {
  return (
    <div className="admin-grid">
      <div className="admin-card"><h3>Total Users</h3><p>{stats.totalUsers || 0}</p></div>
      <div className="admin-card"><h3>Seniors</h3><p>{stats.totalSeniors || 0}</p></div>
      <div className="admin-card"><h3>Caregivers</h3><p>{stats.totalCaregivers || 0}</p></div>
      <div className="admin-card"><h3>Admins</h3><p>{stats.totalAdmins || 0}</p></div>
    </div>
  );
}
