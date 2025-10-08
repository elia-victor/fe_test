import { useState, useEffect, ChangeEvent } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Layout from "./Layout";

interface RowData {
  id?: number;
  IdGerbang: string | number;
  IdGardu: string | number;
  Golongan: string | number;
  date: string;
  Tunai: number;
  eMandiri: number;
  eBri: number;
  eBni: number;
  eBca: number;
}

interface SortConfig {
  key: keyof RowData | null;
  direction: "asc" | "desc";
}

const tabs = [
  "Total Tunai",
  "Total E-Toll",
  "Total Flo",
  "Total KTP",
  "Total Non KTP",
  "Total Keseluruhan",
];

const columnsByTab: Record<string, string[]> = {
  "Total Tunai": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "Tunai"],
  "Total E-Toll": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "E-Toll"],
  "Total Flo": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "Flo"],
  "Total KTP": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "KTP"],
  "Total Non KTP": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "Tunai", "E-Toll", "Flo"],
  "Total Keseluruhan": ["IdGerbang", "IdGardu", "Golongan", "Hari", "Tanggal", "Tunai", "E-Toll", "Flo", "KTP"],
};


const Report: React.FC = () => {
  const [data, setData] = useState<RowData[]>([]);
  const [filtered, setFiltered] = useState<RowData[]>([]);
  const [date, setDate] = useState<string>("2023-11-01");
  const [search, setSearch] = useState<string>("");
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: "asc",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<string>(tabs[0]);

  const activeColumns = columnsByTab[activeTab] || [];

  //Fetch
  const fetchData = async (): Promise<void> => {
    if (!date) return;
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8080/api/lalins?tanggal=${date}&page=${page}`);
      const json = await res.json();

      setTotalPages(json.data.total_pages);
      setData(json.data.rows.rows);
      setFiltered(json.data.rows.rows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  //Handle search
  const handleSearch = (term: string): void => {
    setSearch(term);
    const lower = term.toLowerCase();
    const filteredData = data.filter(
      (row) =>
        row.IdGerbang.toString().toLowerCase().includes(lower) ||
        row.Golongan.toString().toLowerCase().includes(lower) ||
        row.IdGardu.toString().toLowerCase().includes(lower)
    );
    setFiltered(filteredData);
  };

  //Sort table
  const sortTable = (key: string): void => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    // Helper to get sortable value based on column
    const getValue = (row: any) => {
      switch (key) {
        case "E-Toll":
          return (
            (row.eBca || 0) +
            (row.eMandiri || 0) +
            (row.eBni || 0) +
            (row.eBri || 0) +
            (row.eNobu || 0) +
            (row.eDKI || 0) +
            (row.eMega || 0)
          );
        case "KTP":
          return (row.DinasOpr || 0) + (row.DinasMitra || 0) + (row.DinasKary || 0);
        case "Flo":
          return row.eFlo || 0;
        case "Hari":
          return new Date(row.Tanggal).getDay(); // numeric day for consistent sorting
        case "Tanggal":
          return new Date(row.Tanggal).getTime();
        default:
          return row[key] ?? "";
      }
    };

    const sorted = [...filtered].sort((a, b) => {
      const aValue = getValue(a);
      const bValue = getValue(b);

      if (aValue < bValue) return direction === "asc" ? -1 : 1;
      if (aValue > bValue) return direction === "asc" ? 1 : -1;
      return 0;
    });

    setFiltered(sorted);
  };

  //Reset filters
  const resetFilters = (): void => {
    setDate("2023-11-01");
    setActiveTab(tabs[0]);
    setPage(1);
    setSearch("");
    setFiltered(data);
  };

  //Export to CSV
  const exportCSV = (): void => {
    if (filtered.length === 0) return;

    const headers = activeColumns;
    const csvRows = [headers.join(",")];

    filtered.forEach((row) => {
      const values = headers.map((col) => {
        if (col === "Hari") {
          return format(new Date(row.Tanggal), "EEEE", { locale: id });
        } else if (col === "Tanggal") {
          return format(new Date(row.Tanggal), "dd-MM-yyyy", { locale: id });
        } else if (col === "Flo") {
          return row.eFlo ?? 0;
        } else if (col === "E-Toll") {
          return (
            (row.eBca ?? 0) +
            (row.eMandiri ?? 0) +
            (row.eBni ?? 0) +
            (row.eBri ?? 0) +
            (row.eNobu ?? 0) +
            (row.eDKI ?? 0) +
            (row.eMega ?? 0)
          );
        } else if (col === "KTP") {
          return (row.DinasOpr ?? 0) + (row.DinasMitra ?? 0) + (row.DinasKary ?? 0);
        } else {
          return (row as any)[col] ?? "";
        }
      });
      csvRows.push(values.join(","));
    });

    const csv = csvRows.join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    link.download = `Laporan ${activeTab || "lalin"}-${format(new Date(date), "dd-MM-yy", { locale: id })}.csv`;

    link.click();
  };
  
  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <Layout>
      <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Laporan Lalin Per Hari
        </h2>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              handleSearch(e.target.value)
            }
            className="border rounded-md p-2 w-48"
          />
          <input
            type="date"
            value={date}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setDate(e.target.value)
            }
            className="border rounded-md p-2"
          />
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Filter
          </button>
          <button
            onClick={resetFilters}
            disabled={(page === 1 && search === "" && date === "2023-11-01")}
            className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
          >
            Reset
          </button>
          <button
            onClick={exportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 ml-auto"
            disabled={!filtered.length}
          >
            Export
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-gray-200 mb-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition border-b-2 ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-600 hover:text-blue-500 hover:border-blue-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border border-gray-300 rounded-md">
            <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
              <tr>
                {activeColumns.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left"
                    onClick={() => sortTable(col as keyof RowData)}  
                  >
                    {col}
                    {sortConfig.key === col &&
                      (sortConfig.direction === "asc" ? " 🔼" : " 🔽")}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center p-4">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((row, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    {activeColumns.map((col) => (
                      <td key={col} className="px-3 py-2">
                        {
                          col === "Hari"
                            ? format(new Date(row.Tanggal), "EEEE", { locale: id })
                            : col === "Tanggal"
                            ? format(new Date(row.Tanggal), "dd-MM-yyyy", { locale: id })
                            : col === "Flo"
                            ? row.eFlo
                            : col === "E-Toll"
                            ? row.eBca + row.eMandiri + row.eBni + row.eBri + row.eNobu + row.eDKI + row.eMega
                            : col === "KTP"
                            ? row.DinasOpr + row.DinasMitra + row.DinasKary
                            : (row as any)[col] ?? ""
                        }
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={9}
                    className="text-center p-4 text-gray-500 font-medium"
                  >
                    No data found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-3 text-sm">
          <div>
            Page {page} of {totalPages || 1}
          </div>
          <div className="space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Report;
