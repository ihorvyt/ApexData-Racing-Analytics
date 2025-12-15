import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../services/api';
import { Session } from '../types';
import { Card, Button, Input, Select } from '../components/UI';
import { formatLapTime, formatDate } from '../utils';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Filter, Download, ChevronDown, ChevronUp, Calendar, Trophy, Zap, DownloadCloud } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ track: '', vehicle: '', simulator: '' });
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  const [trackOptions, setTrackOptions] = useState<{ value: string, label: string }[]>([]);
  const [simOptions, setSimOptions] = useState<{ value: string, label: string }[]>([]);

  useEffect(() => {
    loadData();
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const tracks = await api.getTracks();
      const sims = await api.getSims();

      setTrackOptions(
        Array.isArray(tracks)
          ? tracks.map(t => typeof t === 'string' ? { value: t, label: t } : { value: t.name, label: t.name })
          : []
      );
      setSimOptions(sims.map(s => ({ value: s, label: s })));
    } catch (e) {
      console.error("Failed to load filter options", e);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getRecentSessions({ ...filters, limit: 50 });
      setSessions(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    loadData();
  };

  const handleDownload = async (sessionId: string, type: 'ld' | 'ldx', filename: string) => {
    try {
      await api.downloadFile(sessionId, type, filename);
    } catch (error) {
      alert("Download failed");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedSession(expandedSession === id ? null : id);
  };

  const getChartData = (session: Session) => {
    return session.laps.map((l) => ({
      lap: l.lap_num,
      time: l.time,
      formatted: formatLapTime(l.time)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Review your recent telemetry sessions and performance.</p>
        </div>
      </div>

      <Card className="!p-4 bg-slate-800/50 backdrop-blur-sm sticky top-20 z-40 border-slate-700/50 shadow-2xl">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <Select
            label="Track"
            options={trackOptions}
            value={filters.track}
            onChange={(e) => setFilters(prev => ({ ...prev, track: e.target.value }))}
            className="md:w-64"
          />
          <Input
            label="Vehicle"
            placeholder="Search vehicle..."
            value={filters.vehicle}
            onChange={(e) => setFilters(prev => ({ ...prev, vehicle: e.target.value }))}
            className="md:w-64"
          />
          <Select
            label="Simulator"
            options={simOptions}
            value={filters.simulator}
            onChange={(e) => setFilters(prev => ({ ...prev, simulator: e.target.value }))}
            className="md:w-64"
          />
          <Button onClick={applyFilters} className="w-full md:w-auto mb-[1px]">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="secondary" onClick={() => { setFilters({ track: '', vehicle: '', simulator: '' }); loadData(); }} className="w-full md:w-auto mb-[1px]">
            Reset
          </Button>
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-slate-900/50 rounded-xl border border-dashed border-slate-700">
            <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No sessions found.</p>
            <p className="text-sm">Upload your first Motec file to get started.</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div key={session._id} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden transition-all hover:border-slate-600 shadow-sm">
              <div
                className="p-6 cursor-pointer"
                onClick={() => toggleExpand(session._id)}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 rounded text-xs font-bold bg-blue-900/50 text-blue-200 border border-blue-800 uppercase tracking-wide">
                        {session.simulator}
                      </span>
                      <h3 className="text-lg font-semibold text-white truncate">{session.track}</h3>
                    </div>
                    <div className="flex items-center text-slate-400 text-sm gap-4">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        {formatDate(session.date)}
                      </span>
                      <span>•</span>
                      <span className="text-slate-300 font-medium">{session.vehicle}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-8 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
                    <div className="text-center px-2">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Fastest Lap</p>
                      <p className="text-xl font-bold text-red-400 font-mono">
                        {formatLapTime(session.fastestLapTime)}
                      </p>
                      <p className="text-xs text-slate-600">Lap {session.fastestLapNum}</p>
                    </div>
                    <div className="w-px h-10 bg-slate-700"></div>
                    <div className="text-center px-2">
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total Laps</p>
                      <p className="text-xl font-bold text-white">{session.totalLaps}</p>
                    </div>
                  </div>

                  <div className="hidden lg:block">
                    {expandedSession === session._id ? <ChevronUp className="text-slate-500" /> : <ChevronDown className="text-slate-500" />}
                  </div>
                </div>
              </div>

              {expandedSession === session._id && (
                <div className="border-t border-slate-700 bg-slate-900/30 p-6 animate-fadeIn">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 h-64 bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                      <h4 className="text-sm font-medium text-slate-400 mb-4 flex items-center gap-2">
                        <Zap className="h-4 w-4 text-yellow-500" />
                        Lap Time Consistency
                      </h4>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={getChartData(session)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                          <XAxis
                            dataKey="lap"
                            stroke="#94a3b8"
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                          />
                          <YAxis
                            domain={['auto', 'auto']}
                            stroke="#94a3b8"
                            tick={{ fontSize: 12 }}
                            tickFormatter={(val) => formatLapTime(val).slice(0, -4)}
                            width={60}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                            itemStyle={{ color: '#f8fafc' }}
                            formatter={(value: number) => [formatLapTime(value), "Time"]}
                            labelFormatter={(label) => `Lap ${label}`}
                          />
                          <Line
                            type="monotone"
                            dataKey="time"
                            stroke="#ef4444"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#ef4444' }}
                            activeDot={{ r: 6, fill: '#fff' }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-6">
                      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                        <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                          <DownloadCloud className="h-4 w-4 text-blue-400" />
                          Source Files
                        </h4>
                        <div className="space-y-3">
                          <Button
                            variant="outline"
                            className="w-full justify-between group"
                            onClick={() => handleDownload(session._id, 'ld', session.filenameLd)}
                          >
                            <span className="font-mono text-xs">{session.filenameLd}</span>
                            <Download className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors" />
                          </Button>
                          {session.filenameLdx && (
                            <Button
                              variant="outline"
                              className="w-full justify-between group"
                              onClick={() => handleDownload(session._id, 'ldx', session.filenameLdx)}
                            >
                              <span className="font-mono text-xs">{session.filenameLdx}</span>
                              <Download className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-red-900/20 to-slate-900 rounded-lg p-4 border border-red-900/30">
                        <h4 className="text-sm font-medium text-red-200 mb-2">Fastest Sector Analysis</h4>
                        <p className="text-xs text-red-200/60 leading-relaxed">
                          Your fastest lap (Lap {session.fastestLapNum}) was {((session.laps.reduce((acc, l) => acc + l.time, 0) / session.totalLaps) - session.fastestLapTime).toFixed(2)}s faster than your average pace. Consistency is key.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;