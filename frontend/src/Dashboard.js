import { useState, useEffect } from "react";
import axios from "axios";
import "./Dashboard.css";

function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/bookings").then((res) => {
      setBookings(res.data.bookings);
      setLoading(false);
    });
  }, []);

  const totalBookings = bookings.length;

  const doctorCounts = bookings.reduce((acc, b) => {
    acc[b.doctor] = (acc[b.doctor] || 0) + 1;
    return acc;
  }, {});

  const dayCounts = bookings.reduce((acc, b) => {
    acc[b.day] = (acc[b.day] || 0) + 1;
    return acc;
  }, {});

  const topDoctor = Object.entries(doctorCounts).sort((a, b) => b[1] - a[1])[0];
  const topDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];

  const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const sortedDays = dayOrder.map((d) => ({ day: d, count: dayCounts[d] || 0 }));
  const maxDayCount = Math.max(...sortedDays.map((d) => d.count), 1);

  const doctors = ["Dr. Patel", "Dr. Kim", "Dr. Johnson"];
  const maxDocCount = Math.max(...doctors.map((d) => doctorCounts[d] || 0), 1);

  if (loading) return <div className="dash-loading">Loading dashboard...</div>;

  return (
    <div className="dash">
      <div className="dash-header">
        <div>
          <h1>CareCall Analytics</h1>
          <p className="dash-sub">Live scheduling performance</p>
        </div>
        <a href="/" className="dash-back">← Back to Chat</a>
      </div>

      <div className="kpi-row">
        <div className="kpi-card">
          <p className="kpi-label">Total Bookings</p>
          <p className="kpi-value">{totalBookings}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Top Doctor</p>
          <p className="kpi-value">{topDoctor ? topDoctor[0] : "—"}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Busiest Day</p>
          <p className="kpi-value">{topDay ? topDay[0] : "—"}</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Resolution Rate</p>
          <p className="kpi-value resolution">100%</p>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <h2>Bookings by Day</h2>
          <div className="bar-chart">
            {sortedDays.map((d) => (
              <div key={d.day} className="bar-group">
                <div className="bar-wrap">
                  <div
                    className="bar"
                    style={{ height: `${(d.count / maxDayCount) * 160}px` }}
                  >
                    {d.count > 0 && <span className="bar-val">{d.count}</span>}
                  </div>
                </div>
                <p className="bar-label">{d.day.slice(0, 3)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h2>Bookings by Doctor</h2>
          <div className="horiz-chart">
            {doctors.map((doc) => (
              <div key={doc} className="horiz-row">
                <p className="horiz-label">{doc}</p>
                <div className="horiz-track">
                  <div
                    className="horiz-bar"
                    style={{
                      width: `${((doctorCounts[doc] || 0) / maxDocCount) * 100}%`,
                    }}
                  />
                </div>
                <p className="horiz-val">{doctorCounts[doc] || 0}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="table-card">
        <h2>Recent Bookings</h2>
        {bookings.length === 0 ? (
          <p className="empty">No bookings yet.</p>
        ) : (
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Day</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b, i) => (
                <tr key={i}>
                  <td>{b.patient}</td>
                  <td>{b.doctor}</td>
                  <td>{b.day}</td>
                  <td>{b.time}</td>
                  <td><span className="badge confirmed">{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;