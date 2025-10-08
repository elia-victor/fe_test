import { useState, useEffect, ChangeEvent } from "react";
import axios from "axios";
import Layout from "./Layout";

interface Gerbang {
  id: number;
  IdCabang: number;
  NamaCabang: string;
  NamaGerbang: string;
}

const Gate = () => {
  const [data, setData] = useState<Gerbang[]>([]);
  const [filtered, setFiltered] = useState<Gerbang[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Gerbang>({
    id: 0,
    IdCabang: 16,
    NamaCabang: "",
    NamaGerbang: "",
  });

  //GET
  const fetchGerbangs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:8080/api/gerbangs",
      );

      const result = res.data;
      if (result.status) {
        const rows = result.data?.rows.rows || result.data || [];
        setData(rows);
        setFiltered(rows);
        setTotalPages(result.data.total_pages);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGerbangs();
  }, []);

  //Search
  const handleSearch = (term: string): void => {
    setSearch(term);
    const lower = term.toLowerCase();
    const filteredData = data.filter(
      (item) =>
        item.NamaCabang.toLowerCase().includes(lower) ||
        item.NamaGerbang.toLowerCase().includes(lower)
    );
    setFiltered(filteredData);
  };

  //Create / Update
  const handleSave = async () => {
    if (!form.NamaCabang || !form.NamaGerbang)
      return alert("Isi semua field!");

    const method = isEditing ? axios.put : axios.post;
    try {
      await method("http://localhost:8080/api/gerbangs/", form);
      alert(`Data ${isEditing ? "diupdate" : "ditambahkan"}!`);
      fetchGerbangs();
      setShowForm(false);
      resetForm();
    } catch (err) {
      console.error("Save error:", err);
      alert("Terjadi kesalahan saat menyimpan data.");
    }
  };

  //Delete
  const handleDelete = async (id: number, IdCabang: number) => {
    if (!window.confirm("Yakin hapus data ini?")) return;
    try {
      await axios.delete("http://localhost:8080/api/gerbangs/", {
        data: { id, IdCabang },
      });
      alert("Data dihapus!");
      fetchGerbangs();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Gagal menghapus data.");
    }
  };

  const handleAdd = () => {
    resetForm();
    setIsEditing(false);
    setShowForm(true);
  };

  const handleEdit = (row: Gerbang) => {
    setForm(row);
    setIsEditing(true);
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({ id: 0, IdCabang: 16, NamaCabang: "", NamaGerbang: "" });
    setIsEditing(false);
  };

  return (
    <Layout>
      <div className="p-6 bg-gray-50 rounded-lg">
        <h2 className="text-lg font-semibold mb-4">Master Data Gerbang</h2>

        {/* Search + Add */}
        <div className="flex justify-between mb-4">
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              handleSearch(e.target.value)
            }
            className="border rounded-md p-2 w-48"
          />
          <button
            className="bg-gray-800 text-white px-4 py-2 rounded"
            onClick={handleAdd}
          >
            + Tambah
          </button>
        </div>

        {/* Form Tambah / Edit */}
        {showForm && ( // ✅ use showForm
          <div className="mb-4 bg-white p-4 rounded shadow">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nama Cabang"
                className="border p-2 rounded"
                value={form.NamaCabang}
                onChange={(e) =>
                  setForm({ ...form, NamaCabang: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Nama Gerbang"
                className="border p-2 rounded"
                value={form.NamaGerbang}
                onChange={(e) =>
                  setForm({ ...form, NamaGerbang: e.target.value })
                }
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                {isEditing ? "Update" : "Simpan"}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-400 text-white px-3 py-1 rounded"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <table className="w-full border-collapse bg-white shadow rounded">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-3 py-2 border">No.</th>
              <th className="px-3 py-2 border">Ruas</th>
              <th className="px-3 py-2 border">Gerbang</th>
              <th className="px-3 py-2 border text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : filtered.length > 0 ? (
              filtered.map((row, i) => (
                <tr key={row.id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 border">{i+1}</td>
                  <td className="px-3 py-2 border">{row.NamaCabang}</td>
                  <td className="px-3 py-2 border">{row.NamaGerbang}</td>
                  <td className="px-3 py-2 border text-center space-x-2">
                    <button
                      onClick={() => {
                        handleEdit(row)
                      }}
                      className="text-blue-600"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(row.id, row.IdCabang)}
                      className="text-red-600"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center py-4 text-gray-500">
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>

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

export default Gate;
