"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react";

interface HistoricalRatePoint {
  date: string;
  conventional30: number | null;
  fha30: number | null;
  va30: number | null;
}

export default function RateHistoryGraph() {
  const [historyData, setHistoryData] = useState<HistoricalRatePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/rates/history");
        if (!response.ok) throw new Error("Failed to fetch rate history");
        const data = await response.json();
        setHistoryData(data);
      } catch (err) {
        console.error("Error fetching rate history:", err);
        setError("Unable to load rate history");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Format data for chart (handle null values)
  const chartData = historyData.map(point => ({
    date: new Date(point.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    fullDate: point.date,
    Conventional: point.conventional30,
    FHA: point.fha30,
    VA: point.va30,
  }));

  // Calculate trends
  const getTrend = (type: "conventional30" | "fha30" | "va30") => {
    const validPoints = historyData.filter(p => p[type] !== null);
    if (validPoints.length < 2) return null;
    const first = validPoints[0][type]!;
    const last = validPoints[validPoints.length - 1][type]!;
    return last - first;
  };

  const conventionalTrend = getTrend("conventional30");
  const fhaTrend = getTrend("fha30");
  const vaTrend = getTrend("va30");

  if (loading) {
    return (
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-zinc-400">Loading rate history...</p>
      </div>
    );
  }

  if (error || chartData.length === 0) {
    return (
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-8 text-center">
        <p className="text-zinc-400">{error || "No historical data available"}</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white mb-2">Rate History (Past Year)</h3>
        <p className="text-zinc-400 text-sm">
          Historical mortgage rates from FRED (Federal Reserve Economic Data)
        </p>
      </div>

      {/* Trend Indicators */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-zinc-900 rounded p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-zinc-400 text-xs">Conventional</span>
            {conventionalTrend !== null && (
              conventionalTrend > 0 ? (
                <TrendingUp className="w-4 h-4 text-red-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-green-500" />
              )
            )}
          </div>
          {conventionalTrend !== null && (
            <p className={`text-sm font-semibold ${conventionalTrend > 0 ? "text-red-500" : "text-green-500"}`}>
              {conventionalTrend > 0 ? "+" : ""}{conventionalTrend.toFixed(2)}%
            </p>
          )}
        </div>
        <div className="bg-zinc-900 rounded p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-zinc-400 text-xs">FHA</span>
            {fhaTrend !== null && (
              fhaTrend > 0 ? (
                <TrendingUp className="w-4 h-4 text-red-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-green-500" />
              )
            )}
          </div>
          {fhaTrend !== null && (
            <p className={`text-sm font-semibold ${fhaTrend > 0 ? "text-red-500" : "text-green-500"}`}>
              {fhaTrend > 0 ? "+" : ""}{fhaTrend.toFixed(2)}%
            </p>
          )}
        </div>
        <div className="bg-zinc-900 rounded p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-zinc-400 text-xs">VA</span>
            {vaTrend !== null && (
              vaTrend > 0 ? (
                <TrendingUp className="w-4 h-4 text-red-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-green-500" />
              )
            )}
          </div>
          {vaTrend !== null && (
            <p className={`text-sm font-semibold ${vaTrend > 0 ? "text-red-500" : "text-green-500"}`}>
              {vaTrend > 0 ? "+" : ""}{vaTrend.toFixed(2)}%
            </p>
          )}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
          <XAxis 
            dataKey="date" 
            stroke="#a1a1aa"
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis 
            stroke="#a1a1aa"
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            domain={['dataMin - 0.5', 'dataMax + 0.5']}
            label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft', fill: '#a1a1aa' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "#27272a", 
              border: "1px solid #3f3f46",
              borderRadius: "6px",
              color: "#fff"
            }}
            labelStyle={{ color: "#a1a1aa" }}
          />
          <Legend 
            wrapperStyle={{ color: "#a1a1aa" }}
          />
          <Line 
            type="monotone" 
            dataKey="Conventional" 
            stroke="#f59e0b" 
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
          <Line 
            type="monotone" 
            dataKey="FHA" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
          <Line 
            type="monotone" 
            dataKey="VA" 
            stroke="#10b981" 
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
