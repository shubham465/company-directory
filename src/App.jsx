import React, { useEffect, useMemo, useState } from "react";

// Utility: debounce
function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

export default function App() {
  const [companies, setCompanies] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters / UI state
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [sortBy, setSortBy] = useState("name_asc");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch("/companies.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load companies.json");
        return res.json();
      })
      .then((data) => {
        if (!mounted) return;
        setCompanies(data);
        setLoading(false);
      })
      .catch(() => {
        // fallback sample data
        const fallback = [
          { id: 1, name: "Nimbus Tech", location: "Bengaluru, India", industry: "Software", employees: 1200, revenue_mn: 45 },
          { id: 2, name: "GreenFoods", location: "Pune, India", industry: "Food & Beverage", employees: 220, revenue_mn: 12 },
          { id: 3, name: "AquaSystems", location: "Mumbai, India", industry: "Water Solutions", employees: 60, revenue_mn: 3.5 },
          { id: 4, name: "Skyline Finance", location: "Delhi, India", industry: "Finance", employees: 430, revenue_mn: 95 },
          { id: 5, name: "Medix Labs", location: "Hyderabad, India", industry: "Healthcare", employees: 150, revenue_mn: 20 },
          { id: 6, name: "BrightBuild", location: "Chennai, India", industry: "Construction", employees: 800, revenue_mn: 60 },
          { id: 7, name: "EduNext", location: "Bengaluru, India", industry: "Education", employees: 90, revenue_mn: 4 },
          { id: 8, name: "AutoVerse", location: "Pune, India", industry: "Automotive", employees: 1400, revenue_mn: 200 },
          { id: 9, name: "Solaris Energy", location: "Jaipur, India", industry: "Energy", employees: 300, revenue_mn: 28 },
          { id: 10, name: "CloudWave", location: "Bengaluru, India", industry: "Cloud Services", employees: 520, revenue_mn: 150 }
        ];
        if (!mounted) return;
        setCompanies(fallback);
        setLoading(false);
      });

    return () => (mounted = false);
  }, []);

  // Derived lists for dropdowns
  const locations = useMemo(() => {
    if (!companies) return [];
    const s = new Set(companies.map((c) => c.location));
    return ["All", ...Array.from(s)];
  }, [companies]);

  const industries = useMemo(() => {
    if (!companies) return [];
    const s = new Set(companies.map((c) => c.industry));
    return ["All", ...Array.from(s)];
  }, [companies]);

  // Debounced search update so typing isn't expensive
  useEffect(() => {
    const handler = debounce(() => setPage(1), 300);
    handler();
    // cleanup not necessary for debounce wrapper here
  }, [q, location, industry, sortBy, pageSize]);

  // Filter + sort
  const processed = useMemo(() => {
    if (!companies) return [];
    let res = [...companies];

    // text search on name
    if (q && q.trim() !== "") {
      const tq = q.trim().toLowerCase();
      res = res.filter((c) => c.name.toLowerCase().includes(tq));
    }

    if (location !== "All") {
      res = res.filter((c) => c.location === location);
    }
    if (industry !== "All") {
      res = res.filter((c) => c.industry === industry);
    }

    // sorting
    switch (sortBy) {
      case "name_asc":
        res.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        res.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "revenue_desc":
        res.sort((a, b) => (b.revenue_mn || 0) - (a.revenue_mn || 0));
        break;
      case "revenue_asc":
        res.sort((a, b) => (a.revenue_mn || 0) - (b.revenue_mn || 0));
        break;
      default:
        break;
    }

    return res;
  }, [companies, q, location, industry, sortBy]);

  const total = processed.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return processed.slice(start, start + pageSize);
  }, [processed, page, pageSize]);

  // Handlers
  const onSearchChange = (v) => {
    setQ(v);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Companies directory</h1>
          <div className="text-sm text-gray-600">Results: {total}</div>
        </header>

        <section className="bg-white p-4 rounded-xl shadow-sm">
          {/* Filters */}
          <div className="grid gap-3 grid-cols-1 md:grid-cols-4 items-end">
            <div>
              <label className="text-xs text-gray-500">Search by name</label>
              <input
                value={q}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Type a company name..."
                className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="text-xs text-gray-500">Location</label>
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500">Industry</label>
              <select
                value={industry}
                onChange={(e) => {
                  setIndustry(e.target.value);
                  setPage(1);
                }}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              >
                {industries.map((it) => (
                  <option key={it} value={it}>
                    {it}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500">Sort</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md"
              >
                <option value="name_asc">Name A → Z</option>
                <option value="name_desc">Name Z → A</option>
                <option value="revenue_desc">Revenue high → low</option>
                <option value="revenue_asc">Revenue low → high</option>
              </select>
            </div>
          </div>

          {/* Additional controls */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">Page size:</div>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 border rounded-md"
              >
                <option value={5}>5</option>
                <option value={6}>6</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>

            <div className="text-sm text-gray-500">Showing {Math.min(total, (page - 1) * pageSize + 1)} - {Math.min(total, page * pageSize)} of {total}</div>
          </div>

          {/* Content area */}
          <div className="mt-4">
            {loading ? (
              <div className="py-12 text-center text-gray-500">Loading companies...</div>
            ) : error ? (
              <div className="py-12 text-center text-red-500">Error: {error}</div>
            ) : processed.length === 0 ? (
              <div className="py-12 text-center text-gray-500">No companies match your filters.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paged.map((c) => (
                  <article key={c.id} className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-start justify-between">
                      <h3 className="font-medium text-lg">{c.name}</h3>
                      <div className="text-xs text-gray-500">{c.location}</div>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{c.industry}</p>

                    <div className="mt-3 flex items-center justify-between text-sm text-gray-700">
                      <div>Employees: <span className="font-semibold">{c.employees ?? '—'}</span></div>
                      <div>Revenue: <span className="font-semibold">{c.revenue_mn ?? '—'}M</span></div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <button className="px-3 py-1 text-sm rounded-md border hover:bg-gray-50">View</button>
                      <button className="px-3 py-1 text-sm rounded-md border hover:bg-gray-50">Edit</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {!loading && processed.length > 0 && (
            <nav className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Prev
                </button>

                <div className="hidden sm:flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      style={p === page ? {backgroundColor: 'blue', text: 'white'}: {}}
                      className={`px-3 py-1 rounded ${
                        p === page ? 'bg-blue-500 text-white' : 'bg-white border'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 border rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>

              <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
            </nav>
          )}
        </section>

      </div>
    </div>
  );
}
