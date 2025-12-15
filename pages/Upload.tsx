import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button, Card, Select, Input } from '../components/UI';
import { Upload as UploadIcon, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const UploadSession: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form State
  const [files, setFiles] = useState<{ ld: File | null; ldx: File | null }>({ ld: null, ldx: null });
  const [metadata, setMetadata] = useState({
    track: '',
    vehicle: '',
    simulator: '',
  });

  // Options
  const [cars, setCars] = useState<string[]>([]);
  const [tracks, setTracks] = useState<string[]>([]);
  const [sims, setSims] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [carsData, tracksData, simsData] = await Promise.all([
          api.getCars(),
          api.getTracks(),
          api.getSims(),
        ]);
        
        setCars(carsData);
        setTracks(
            Array.isArray(tracksData) 
            ? tracksData.map(t => typeof t === 'string' ? t : t.name)
            : []
        );
        setSims(simsData);
      } catch (err) {
        console.error("Failed to load metadata options", err);
      }
    };
    fetchData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'ld' | 'ldx') => {
    if (e.target.files && e.target.files[0]) {
      setFiles((prev) => ({ ...prev, [type]: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.ld) {
      setError('The .ld telemetry file is required.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', files.ld);
    if (files.ldx) formData.append('ldx', files.ldx);
    if (metadata.track) formData.append('track', metadata.track);
    if (metadata.vehicle) formData.append('vehicle', metadata.vehicle);
    if (metadata.simulator) formData.append('simulator', metadata.simulator);

    try {
      await api.uploadSession(formData);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center animate-fadeIn">
        <div className="h-20 w-20 bg-green-900/30 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Upload Complete!</h2>
        <p className="text-slate-400">Processing your telemetry data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Upload Telemetry</h1>
        <p className="text-slate-400 mt-1">Import your Motec log files to analyze your performance.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* File Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white border-b border-slate-700 pb-2">1. Select Files</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* LD File */}
              <div className={`border-2 border-dashed rounded-xl p-6 transition-all text-center ${files.ld ? 'border-red-500/50 bg-red-900/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900/50'}`}>
                <input
                  type="file"
                  id="ld-file"
                  accept=".ld"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, 'ld')}
                />
                <label htmlFor="ld-file" className="cursor-pointer block h-full">
                   {files.ld ? (
                     <div className="flex flex-col items-center gap-2">
                       <FileText className="h-10 w-10 text-red-500" />
                       <span className="text-sm font-medium text-white break-all">{files.ld.name}</span>
                       <span className="text-xs text-slate-400">{(files.ld.size / 1024 / 1024).toFixed(2)} MB</span>
                       <Button type="button" variant="outline" size="sm" className="mt-2 text-xs py-1" onClick={(e) => { e.preventDefault(); setFiles(p => ({...p, ld: null})) }}>Remove</Button>
                     </div>
                   ) : (
                     <div className="flex flex-col items-center gap-2 py-4">
                       <div className="p-3 bg-slate-800 rounded-full">
                         <UploadIcon className="h-6 w-6 text-slate-400" />
                       </div>
                       <span className="text-sm font-medium text-slate-200">Main Telemetry (.ld)</span>
                       <span className="text-xs text-slate-500">Required</span>
                     </div>
                   )}
                </label>
              </div>

              {/* LDX File */}
              <div className={`border-2 border-dashed rounded-xl p-6 transition-all text-center ${files.ldx ? 'border-red-500/50 bg-red-900/10' : 'border-slate-700 hover:border-slate-500 bg-slate-900/50'}`}>
                <input
                  type="file"
                  id="ldx-file"
                  accept=".ldx"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, 'ldx')}
                />
                <label htmlFor="ldx-file" className="cursor-pointer block h-full">
                   {files.ldx ? (
                     <div className="flex flex-col items-center gap-2">
                       <FileText className="h-10 w-10 text-red-500" />
                       <span className="text-sm font-medium text-white break-all">{files.ldx.name}</span>
                       <span className="text-xs text-slate-400">{(files.ldx.size / 1024).toFixed(2)} KB</span>
                        <Button type="button" variant="outline" size="sm" className="mt-2 text-xs py-1" onClick={(e) => { e.preventDefault(); setFiles(p => ({...p, ldx: null})) }}>Remove</Button>
                     </div>
                   ) : (
                     <div className="flex flex-col items-center gap-2 py-4">
                       <div className="p-3 bg-slate-800 rounded-full">
                         <UploadIcon className="h-6 w-6 text-slate-400" />
                       </div>
                       <span className="text-sm font-medium text-slate-200">Lap Index (.ldx)</span>
                       <span className="text-xs text-slate-500">Optional</span>
                     </div>
                   )}
                </label>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white border-b border-slate-700 pb-2">2. Session Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select 
                label="Simulator"
                required
                options={sims.map(s => ({ value: s, label: s }))}
                value={metadata.simulator}
                onChange={(e) => setMetadata({ ...metadata, simulator: e.target.value })}
              />
              <Select 
                label="Track"
                required
                options={tracks.map(t => ({ value: t, label: t }))}
                value={metadata.track}
                onChange={(e) => setMetadata({ ...metadata, track: e.target.value })}
              />
              <div className="md:col-span-2">
                <div className="relative">
                    <Input 
                      label="Vehicle"
                      required
                      placeholder="e.g. Porsche 911 GT3 R"
                      value={metadata.vehicle}
                      onChange={(e) => setMetadata({ ...metadata, vehicle: e.target.value })}
                      list="cars-datalist"
                    />
                    <datalist id="cars-datalist">
                        {cars.map((car, idx) => (
                            <option key={idx} value={car} />
                        ))}
                    </datalist>
                </div>
                <p className="text-xs text-slate-500 mt-1">Start typing to see suggestions from the database.</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-900/50 rounded-lg p-4 flex items-center gap-3 text-red-400">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-4">
            <Button type="button" variant="secondary" onClick={() => navigate('/')}>Cancel</Button>
            <Button type="submit" isLoading={loading}>Upload Session</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UploadSession;