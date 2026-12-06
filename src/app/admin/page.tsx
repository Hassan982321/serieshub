import AdminDashboard from './admin-dashboard';
export default function AdminPage(){if(process.env.NODE_ENV==='production')return <main className="page-shell"><div className="empty-state"><h1>Local admin only</h1><p>The SeriesHub content manager is available only while running the development server on your computer.</p></div></main>;return <AdminDashboard/>;}
