"use client";
import { useState } from "react";

const MEETING_TYPES = ["Daily Standup", "Weekly Team Sync", "Sprint Review / Demo", "1:1 Meeting", "All-Hands", "Planning / Grooming", "Retrospective"];
const FREQUENCIES = ["Daily", "Weekly", "Bi-weekly", "Monthly", "Quarterly"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [teamMembers, setTeamMembers] = useState("");
  const [meetingType, setMeetingType] = useState(MEETING_TYPES[1]);
  const [meetingFrequency, setMeetingFrequency] = useState(FREQUENCIES[1]);
  const [timezone, setTimezone] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!teamMembers.trim()) { setError("Team member list is required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamMembers, meetingType, meetingFrequency, timezone }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-pink-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📅</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Team Availability Scheduler</h1>
            <p className="text-xs text-slate-400">Timezone optimization · Heatmap · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Team & Meeting Details</h2>
          <div><label className="block text-xs text-slate-400 mb-1">Team Members & Timezones</label>
            <textarea value={teamMembers} onChange={e => setTeamMembers(e.target.value)} rows={4}
              placeholder="Format: Name | Timezone | Working Hours&#10;e.g., Alice | PT (UTC-8) | 9am-6pm&#10;Bob | ET (UTC-5) | 8am-5pm&#10;Carla | UK (UTC+0) | 8am-4pm"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-slate-500 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">Meeting Type</label>
              <select value={meetingType} onChange={e => setMeetingType(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500">
                {MEETING_TYPES.map(m => <option key={m}>{m}</option>)}</select></div>
            <div><label className="block text-xs text-slate-400 mb-1">Frequency</label>
              <select value={meetingFrequency} onChange={e => setMeetingFrequency(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500">
                {FREQUENCIES.map(f => <option key={f}>{f}</option>)}</select></div>
          </div>
          <div><label className="block text-xs text-slate-400 mb-1">Scheduling Preference</label>
            <input value={timezone} onChange={e => setTimezone(e.target.value)} placeholder="e.g., prioritize EU hours, avoid Mondays"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-slate-500" /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-pink-600 hover:bg-pink-500 disabled:bg-pink-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Finding Optimal Times..." : "📅 Find Optimal Meeting Times"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Recommended Schedule</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-pink-400 hover:text-pink-300 border border-pink-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
