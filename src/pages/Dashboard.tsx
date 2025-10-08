import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import Layout from "./Layout";

interface LalinData {
  tunai: number;
  ktp: number;
  eBca: number;
  eBri: number;
  eBni: number;
  eDKI: number;
  eMandiri: number;
  eMega: number;
  eFlo: number;
}

const COLORS = ["#4F46E5", "#EAB308", "#22C55E"];

const Dashboard = () => {
  const [date, setDate] = useState("2023-11-01");
  const [data, setData] = useState<LalinData | null>(null);
  const [paymentData, setPaymentData] = useState<LalinData | null>(null);
  const [gateData, setGateData] = useState<{ name: string; value: number }[]>([]);
  const [shiftData, setShiftData] = useState<{ name: string; value: number }[]>([]);
  const [branchData, setBranchData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(false);

  const filterByDate = () => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:8080/api/lalins?tanggal=${date}`
        );
        const rows = res.data.data.rows.rows;

        const paymentCount = rows.reduce(
          (acc: LalinData, cur: any) => {
            acc.eBca += cur.eBca;
            acc.eBri += cur.eBri;
            acc.eBni += cur.eBni;
            acc.eDKI += cur.eDKI;
            acc.eMandiri += cur.eMandiri;
            acc.eMega += cur.eMega;
            acc.eFlo += cur.eFlo;
            acc.tunai += cur.Tunai;
            acc.ktp += (cur.DinasKary + cur.DinasMitra + cur.DinasOpr);
            return acc;
          },
          {
            eBca: 0,
            eBri: 0,
            eBni: 0,
            eDKI: 0,
            eMandiri: 0,
            eMega: 0,
            eFlo: 0,
            ktp: 0,
            tunai: 0,
          }
        );

        const gateCount: Record<number, number> = {};
        rows.forEach((row: any) => {
          const totalPerRow =
            row.Tunai +
            row.DinasKary +
            row.DinasMitra +
            row.DinasOpr +
            row.eBca +
            row.eBri +
            row.eBni +
            row.eDKI +
            row.eMandiri +
            row.eMega +
            row.eFlo;
            gateCount[row.IdAsalGerbang] = (gateCount[row.IdAsalGerbang] || 0) + totalPerRow;
        });

        const shiftCount: Record<string, number> = { total: 0 };
        rows.forEach((row: any) => {
          const totalPerRow =
            row.Tunai +
            row.DinasKary +
            row.DinasMitra +
            row.DinasOpr +
            row.eBca +
            row.eBri +
            row.eBni +
            row.eDKI +
            row.eMandiri +
            row.eMega +
            row.eFlo;
            shiftCount.total += totalPerRow;
            shiftCount[row.Shift] = (shiftCount[row.Shift] || 0) + totalPerRow;
        });

        const branchCount: Record<string, number> = { total: 0 };
        rows.forEach((row: any) => {
          const totalPerRow =
            row.Tunai +
            row.DinasKary +
            row.DinasMitra +
            row.DinasOpr +
            row.eBca +
            row.eBri +
            row.eBni +
            row.eDKI +
            row.eMandiri +
            row.eMega +
            row.eFlo;
            branchCount.total += totalPerRow;
            branchCount[row.IdGardu] = (branchCount[row.IdGardu] || 0) + totalPerRow;
        });

        setData(rows);
        setPaymentData(paymentCount);
        setGateData(gateCount);
        setShiftData(shiftCount);
        setBranchData(branchCount);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  };

  useEffect(() => {
    filterByDate();
  }, [])

  const paymentChartData = paymentData
    ? Object.entries(paymentData).map(([key, value]) => ({
        name: key.replace(/^e/, "").toUpperCase(),
        value,
      })).sort((a, b) => b.value - a.value)
    : [];

  const gateChartData = gateData ? Object.entries(gateData)
    .map(([key, value]) => ({
      name: `Gate ${key}`,
      value,
    }))
    .sort((a, b) => b.value - a.value)
    : [];

  const shiftChartData = shiftData
  ? Object.entries(shiftData)
      .filter(([key]) => key !== "total")
      .map(([key, value]) => ({
        name: `Shift ${key}`,
        value: Number(((value / shiftData.total) * 100).toFixed(2))
      }))
      .sort((a, b) => Number(b.value) - Number(a.value))
  : [];

  const branchChartData = branchData
  ? Object.entries(branchData)
      .filter(([key]) => key !== "total")
      .map(([key, value]) => ({
        name: `Gardu ${key}`,
        value: Number(((value / branchData.total) * 100).toFixed(2))
      }))
      .sort((a, b) => Number(b.value) - Number(a.value))
  : [];

  const CustomLegend = ({ payload }: CustomLegendProps) => (
    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
      <h2 className="text-gray-700 mb-2 text-sm font-semibold">
        Total Lalin
      </h2>
      {payload?.map((entry, index) => (
        <li key={index} style={{ color: entry.color, marginBottom: 4 }}>
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              backgroundColor: entry.color,
              borderRadius: "50%",
              marginRight: 6,
            }}
          />
          {entry.value} - <strong>{entry.payload.value}%</strong>
        </li>
      ))}
    </ul>
  );

  return (
    <Layout>
      <div>
        <h1 className="text-xl font-semibold mb-4">Dashboard</h1>

        <div className="flex items-center gap-3 mb-6">
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-gray-300 rounded-md pl-8 pr-3 py-1.5 focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            onClick={() => filterByDate()}
            className="bg-gray-600 text-white px-4 py-1.5 rounded-md hover:bg-gray-700"
          >
            Filter
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-6 h-screen space-y-6">
              <div className="bg-white p-4 rounded-xl shadow flex-1 flex flex-col justify-center items-center">
                <h2 className="text-gray-700 mb-2 text-sm font-semibold">
                  Total Lalin per Payment
                </h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={paymentChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#4F46E5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white p-4 rounded-xl shadow flex-1 flex flex-col justify-center items-center">
                <h2 className="text-gray-700 mb-2 text-sm font-semibold">
                  Total Lalin per Gate
                </h2>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={gateChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#EAB308" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col gap-6 h-screen space-y-6">
              <div className="bg-white p-4 rounded-xl shadow flex-1 flex flex-col justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={shiftChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={70}
                      label
                    >
                      {shiftChartData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Legend content={<CustomLegend />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white p-4 rounded-xl shadow flex-1 flex flex-col justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={branchChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={70}
                      label
                    >
                      {branchChartData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Legend content={<CustomLegend />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
