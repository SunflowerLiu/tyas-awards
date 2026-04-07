"use client";

import { useState } from "react";

const REPORT_TYPES = [
  { value: "full", label: "Full Results", desc: "All nominations with teacher, student, award, and status details" },
  { value: "award", label: "Per-Award", desc: "Nominations grouped by award category" },
  { value: "teacher", label: "Per-Teacher", desc: "Nominations grouped by teacher" },
  { value: "summary", label: "Summary", desc: "Aggregate statistics and completion rates" },
] as const;

const FORMATS = [
  { value: "xlsx", label: "Excel (.xlsx)", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  { value: "pdf", label: "PDF (.pdf)", mime: "application/pdf" },
] as const;

export default function ReportsPage() {
  const [reportType, setReportType] = useState<string>("full");
  const [format, setFormat] = useState<string>("xlsx");
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleDownload() {
    setDownloading(true);
    setMessage("");

    try {
      const res = await fetch(
        `/api/admin/export?type=${reportType}&format=${format}`
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Download failed" }));
        throw new Error(err.message || "Download failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tyas-${reportType}-report.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setMessage("Report downloaded successfully");
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : "Download failed"}`);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          Generate and download reports from the awards system
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Report Type Selector */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Report Type</h2>
          <p className="mt-1 text-sm text-slate-500">Select the type of report to generate</p>
          <div className="mt-4 space-y-3">
            {REPORT_TYPES.map((type) => (
              <label
                key={type.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  reportType === type.value
                    ? "border-amber-400 bg-amber-50/50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="reportType"
                  value={type.value}
                  checked={reportType === type.value}
                  onChange={(e) => setReportType(e.target.value)}
                  className="mt-0.5 h-4 w-4 border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <p className="text-sm font-medium text-slate-900">{type.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{type.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Format Selector + Download */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Output Format</h2>
            <p className="mt-1 text-sm text-slate-500">Choose the file format for your report</p>
            <div className="mt-4 space-y-3">
              {FORMATS.map((f) => (
                <label
                  key={f.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                    format === f.value
                      ? "border-amber-400 bg-amber-50/50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="format"
                    value={f.value}
                    checked={format === f.value}
                    onChange={(e) => setFormat(e.target.value)}
                    className="h-4 w-4 border-slate-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm font-medium text-slate-900">{f.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Generate Report</h2>
            <p className="mt-2 text-sm text-slate-500">
              Generating:{" "}
              <span className="font-medium text-slate-700">
                {REPORT_TYPES.find((t) => t.value === reportType)?.label}
              </span>{" "}
              as{" "}
              <span className="font-medium text-slate-700">
                {FORMATS.find((f) => f.value === format)?.label}
              </span>
            </p>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="mt-4 w-full rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              {downloading ? "Generating..." : "Download Report"}
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            message.includes("Error")
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Info Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Report Descriptions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {REPORT_TYPES.map((type) => (
            <div key={type.value} className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">{type.label}</p>
              <p className="mt-1 text-xs text-slate-500">{type.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
