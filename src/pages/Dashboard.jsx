import React, { useState, useEffect } from "react";
import axios from "axios";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";
import "./Dashboard.css";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const API_URL = "http://127.0.0.1:8000/api/register/";
const ITEMS_PER_PAGE = 4;

export default function Dashboard() {
  const [dark, setDark] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    name: "",
    district: "",
    mobile: "",
  });

  const [currentPage, setCurrentPage] = useState(1);

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    axios
      .get(API_URL)
      .then(res => {
        setCandidates(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* ================= STATS (FULL DATA) ================= */
  const total = candidates.length;
  const male = candidates.filter(c => c.gender === "Male").length;
  const female = candidates.filter(c => c.gender === "Female").length;

  /* ================= FILTER ================= */
  const filtered = candidates.filter(c =>
    c.name?.toLowerCase().includes(filters.name.toLowerCase()) &&
    c.district?.toLowerCase().includes(filters.district.toLowerCase()) &&
    c.mobile?.includes(filters.mobile)
  );

  /* reset page when filter changes */
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCandidates = filtered.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  /* ================= CHART DATA (FULL DATA) ================= */
  const pieData = {
    labels: ["Male", "Female"],
    datasets: [{ data: [male, female] }],
  };

  const ageGroups = { "18–25": 0, "26–35": 0, "36–45": 0, "46+": 0 };
  candidates.forEach(c => {
    if (c.age <= 25) ageGroups["18–25"]++;
    else if (c.age <= 35) ageGroups["26–35"]++;
    else if (c.age <= 45) ageGroups["36–45"]++;
    else ageGroups["46+"]++;
  });

  const barData = {
    labels: Object.keys(ageGroups),
    datasets: [{ data: Object.values(ageGroups) }],
  };

  const districtCounts = {};
  candidates.forEach(c => {
    districtCounts[c.district] =
      (districtCounts[c.district] || 0) + 1;
  });

  const districtData = {
    labels: Object.keys(districtCounts),
    datasets: [{ data: Object.values(districtCounts) }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom" } },
  };

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading Dashboard...</h2>;
  }

  return (
    <div className={`dashboard ${dark ? "dark" : ""}`}>
      {/* ================= HEADER ================= */}
      <div className="top-bar">
        <h2>Admin Dashboard</h2>
        <button onClick={() => setDark(!dark)}>
          {dark ? "☀ Light" : "🌙 Dark"}
        </button>
      </div>

      {/* ================= STATS ================= */}
      <div className="stats">
        <div className="stat">Total<span>{total}</span></div>
        <div className="stat">Male<span>{male}</span></div>
        <div className="stat">Female<span>{female}</span></div>
        {/* <div className="stat">Filtered<span>{filtered.length}</span></div> */}
      </div>

      {/* ================= CHARTS ================= */}
      <div className="charts">
        <div className="chart-card">
          <h4>Gender Ratio</h4>
          <Pie data={pieData} options={chartOptions} />
        </div>

        <div className="chart-card">
          <h4>Age Distribution</h4>
          <Bar data={barData} options={chartOptions} />
        </div>

        <div className="chart-card">
          <h4>District Wise</h4>
          <Bar data={districtData} options={chartOptions} />
        </div>
      </div>

      {/* ================= FILTERS ================= */}
      <div className="filters">
        <input
          placeholder="Search Name"
          onChange={e =>
            setFilters({ ...filters, name: e.target.value })
          }
        />
        <input
          placeholder="District"
          onChange={e =>
            setFilters({ ...filters, district: e.target.value })
          }
        />
        <input
          placeholder="Mobile"
          onChange={e =>
            setFilters({ ...filters, mobile: e.target.value })
          }
        />
      </div>

      {/* ================= CARDS (PAGINATED) ================= */}
      <div className="cards">
        {paginatedCandidates.map(c => (
          <div key={c.id} className="card">
            {c.photo && <img src={c.photo} alt={c.name} />}
            <h4>{c.name}</h4>
            <p>{c.gender} | {c.age}</p>
            <p>{c.district}</p>
            <p>{c.mobile}</p>
          </div>
        ))}
      </div>

      {/* ================= PAGINATION UI ================= */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            ◀ Prev
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next ▶
          </button>
        </div>
      )}
    </div>
  );
}
