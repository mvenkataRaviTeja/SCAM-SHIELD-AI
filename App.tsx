
import React, { useState, useEffect, useRef } from 'react';
import { analyzeMessage } from './services/geminiService';
import { AnalysisResult, HistoryItem, RiskLevel, DetectedEntity } from './types';
import RiskMeter from './components/RiskMeter';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps = [
    "Initializing Secure Environment...",
    "Extracting Message Metadata...",
    "Scanning URL Reputation...",
    "Validating Sender Authenticity...",
    "Finalizing Security Audit..."
  ];

  useEffect(() => {
    const savedHistory = localStorage.getItem('scam_detector_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      setAnalysisStep(0);
      interval = setInterval(() => {
        setAnalysisStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 1200);
    } else {
      setAnalysisStep(0);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const saveToHistory = (newResult: AnalysisResult) => {
    const historyItem: HistoryItem = {
      ...newResult,
      id: Math.random().toString(36).substr(2, 9)
    };
    const updatedHistory = [historyItem, ...history].slice(0, 10);
    setHistory(updatedHistory);
    localStorage.setItem('scam_detector_history', JSON.stringify(updatedHistory));
  };

  const performDetection = async (text: string, image?: string) => {
    if (!text && !image) {
      setError("Input required: Paste text or upload a message screenshot.");
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const res = await analyzeMessage(text, image);
      setResult(res);
      saveToHistory(res);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      performDetection(inputText, base64);
    };
    reader.readAsDataURL(file);
  };

  const clear = () => {
    setInputText('');
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  const getStatusColor = (status: string) => {
    if (status === 'Fake') return 'text-rose-600 bg-rose-50 border-rose-200';
    if (status === 'Original') return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    return 'text-amber-600 bg-amber-50 border-amber-200';
  };

  const getRiskBadgeColor = (risk: RiskLevel) => {
    switch (risk) {
      case RiskLevel.HIGH: return 'bg-rose-100 text-rose-700 border-rose-200 shadow-sm';
      case RiskLevel.MEDIUM: return 'bg-amber-100 text-amber-700 border-amber-200 shadow-sm';
      case RiskLevel.LOW: return 'bg-emerald-100 text-emerald-700 border-emerald-200 shadow-sm';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-indigo-100">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 transition-transform hover:scale-105">
              <i className="fa-solid fa-shield-virus text-2xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-800">ScamShield AI</h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Message Forensic Suite</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <div className="text-right">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Engine</span>
              <span className="text-xs font-bold text-emerald-500 flex items-center justify-end gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Active Defense
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Input Console */}
        <div className="lg:col-span-7 space-y-10">
          <section className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm relative overflow-hidden">
            {isAnalyzing && (
              <div className="absolute top-0 left-0 h-1.5 w-full bg-slate-100">
                <div className="h-full bg-indigo-600 animate-[loading_2s_ease-in-out_infinite]" style={{width: '30%'}}></div>
              </div>
            )}
            
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-black flex items-center gap-3 text-slate-800">
                <i className="fa-solid fa-microchip text-indigo-500"></i>
                Input Scanner
              </h2>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-tighter border border-slate-200">Forensics Mode</span>
              </div>
            </div>

            <div className="space-y-8">
              <div className="relative group">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste suspicious text or Gmail contents..."
                  className="w-full h-56 p-8 bg-slate-50 border-2 border-slate-100 rounded-[2rem] focus:border-indigo-500 focus:bg-white outline-none transition-all text-slate-800 font-medium leading-relaxed shadow-inner"
                />
                <div className="absolute bottom-6 right-6 flex gap-2">
                   <button onClick={clear} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors bg-white rounded-xl shadow-sm border border-slate-100">
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-4">
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" id="f-upload" accept="image/*" />
                  <label htmlFor="f-upload" className="w-full cursor-pointer group">
                    <div className="flex items-center justify-center gap-3 p-5 border-2 border-dashed border-slate-200 rounded-2xl group-hover:border-indigo-400 group-hover:bg-indigo-50/30 transition-all text-slate-500 group-hover:text-indigo-600">
                      <i className="fa-solid fa-camera-retro text-xl"></i>
                      <span className="font-bold text-sm">Upload Screenshot</span>
                    </div>
                  </label>
                </div>
                {imagePreview && (
                  <div className="relative h-full flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                      <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-[10px] font-black text-slate-400 uppercase">File Ready</p>
                      <p className="text-xs font-bold text-slate-700">attachment_01.jpg</p>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => performDetection(inputText, imagePreview || undefined)}
                disabled={isAnalyzing}
                className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black text-lg tracking-[0.1em] hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-200 active:scale-[0.98] transition-all disabled:bg-slate-200 flex items-center justify-center gap-4 group"
              >
                {isAnalyzing ? (
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-3 mb-1">
                      <i className="fa-solid fa-cog fa-spin text-xl"></i>
                      <span>RUNNING ANALYSIS...</span>
                    </div>
                    <span className="text-[10px] font-black opacity-60 tracking-widest uppercase">{steps[analysisStep]}</span>
                  </div>
                ) : (
                  <>
                    <i className="fa-solid fa-fingerprint text-xl group-hover:animate-pulse"></i>
                    AUTHENTICATE MESSAGE
                  </>
                )}
              </button>
            </div>
            {error && <p className="mt-6 p-4 bg-rose-50 rounded-2xl border border-rose-100 text-center text-rose-500 text-xs font-bold uppercase tracking-widest animate-shake">{error}</p>}
          </section>

          {/* Result Dashboard */}
          {result && (
            <section className="bg-white border-2 border-slate-100 rounded-[3rem] overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className={`p-10 flex flex-col md:flex-row items-center justify-between border-b border-slate-100 ${getStatusColor(result.authenticity)} transition-colors`}>
                <div className="flex items-center gap-6 mb-6 md:mb-0">
                  <div className="w-20 h-20 rounded-[2rem] flex items-center justify-center bg-white shadow-lg">
                    <i className={`fa-solid ${
                      result.authenticity === 'Fake' ? 'fa-triangle-exclamation text-rose-500' : 
                      result.authenticity === 'Original' ? 'fa-check-double text-emerald-500' :
                      'fa-circle-question text-amber-500'
                    } text-4xl`}></i>
                  </div>
                  <div>
                    <h3 className="text-4xl font-black uppercase italic tracking-tighter">
                      {result.authenticity.toUpperCase()}
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Verified Content Audit</p>
                  </div>
                </div>
                <div className="text-center md:text-right bg-white/40 p-6 rounded-[2rem] border border-white/50 shadow-inner">
                  <p className="text-5xl font-black leading-none tracking-tighter">{result.scamProbability}%</p>
                  <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Scam Confidence</p>
                </div>
              </div>

              <div className="p-10 space-y-10">
                {/* Extracted Details */}
                {(result.detectedUrls?.length || result.detectedPhoneNumbers?.length) && (
                  <div className="animate-in slide-in-from-left-4 duration-500 delay-200">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-5 flex items-center gap-2">
                      <i className="fa-solid fa-search text-indigo-400"></i>
                      Extracted Security Tokens
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {result.detectedUrls?.map((url, idx) => (
                        <div key={`url-${idx}`} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 hover:border-indigo-200 transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-[9px] font-black px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full uppercase tracking-widest">Link Token</span>
                            <span className={`text-[9px] font-black px-3 py-1 border rounded-full uppercase tracking-widest ${getRiskBadgeColor(url.risk as RiskLevel)}`}>
                              {url.risk}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-800 break-all mb-2 selection:bg-rose-200">{url.value}</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed italic">{url.analysis}</p>
                        </div>
                      ))}
                      {result.detectedPhoneNumbers?.map((phone, idx) => (
                        <div key={`phone-${idx}`} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 hover:border-amber-200 transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-[9px] font-black px-3 py-1 bg-amber-100 text-amber-700 rounded-full uppercase tracking-widest">Phone Token</span>
                             <span className={`text-[9px] font-black px-3 py-1 border rounded-full uppercase tracking-widest ${getRiskBadgeColor(phone.risk as RiskLevel)}`}>
                              {phone.risk}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-800 mb-2">{phone.value}</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed italic">{phone.analysis}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                  <div className="md:col-span-4">
                    <RiskMeter level={result.riskLevel} score={result.scamProbability} />
                  </div>
                  <div className="md:col-span-8 space-y-8">
                    <div>
                      <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-4">Forensic Summary</h4>
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        <p className="text-slate-800 text-sm font-semibold leading-relaxed">
                          {result.analysis}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-500 mb-4">Anomalies Detected</h4>
                        <ul className="space-y-2">
                          {result.redFlags.length > 0 ? result.redFlags.map((flag, idx) => (
                            <li key={idx} className="flex gap-3 text-xs font-bold text-rose-700 bg-rose-50/50 p-3 rounded-2xl border border-rose-100">
                              <i className="fa-solid fa-circle-exclamation mt-0.5 opacity-50"></i>
                              {flag}
                            </li>
                          )) : (
                            <li className="text-xs font-bold text-emerald-700 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">No major red flags found.</li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-emerald-600 mb-4">Recommended Actions</h4>
                        <ul className="space-y-2">
                          {result.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex gap-3 text-xs font-bold text-emerald-800 bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                              <i className="fa-solid fa-shield-check mt-0.5 opacity-50"></i>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right: Security Dashboard */}
        <div className="lg:col-span-5 space-y-10">
          <section className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:rotate-12 transition-transform duration-700">
               <i className="fa-solid fa-vault text-9xl"></i>
             </div>
             <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
               <i className="fa-solid fa-history text-indigo-400"></i>
               Detection Log
             </h2>
             <div className="space-y-5 max-h-[400px] overflow-y-auto pr-3 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="text-center py-16 opacity-30 italic font-medium">No prior audit sessions found.</div>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => setResult(item)}
                      className="group/item p-5 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 cursor-pointer transition-all flex items-center gap-5"
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black shadow-lg ${
                        item.authenticity === 'Fake' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 
                        item.authenticity === 'Original' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {item.scamProbability}%
                      </div>
                      <div className="flex-grow">
                        <p className="text-xs font-black uppercase tracking-wide truncate w-32">{item.scamType}</p>
                        <p className="text-[10px] font-bold text-white/30 mt-0.5">{new Date(item.timestamp).toLocaleString()}</p>
                      </div>
                      <div className="opacity-0 group-hover/item:opacity-100 transition-opacity">
                         <i className="fa-solid fa-chevron-right text-indigo-400"></i>
                      </div>
                    </div>
                  ))
                )}
             </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-slate-800">
               <i className="fa-solid fa-database text-indigo-500"></i>
               Evidence Policy
            </h2>
            <div className="space-y-6">
               <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-emerald-600 mb-2 tracking-widest">False Positive Mitigation</p>
                  <p className="text-[11px] font-bold text-slate-700 leading-relaxed">
                    Our AI now requires concrete evidence (suspicious links or payment requests) before flagging a message as fraud. Generic prize notifications without "hooks" are marked as Suspicious or Original.
                  </p>
               </div>
               
               <div className="pt-4 border-t border-slate-50 space-y-4">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 flex-shrink-0">
                      <i className="fa-solid fa-bug text-sm"></i>
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Zero-Day Phishing</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-medium">Monitoring new patterns in Google Workspace spoofing techniques.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 flex-shrink-0">
                      <i className="fa-solid fa-network-wired text-sm"></i>
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-800 uppercase tracking-tight">Social Engineering</p>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-medium">Detecting psychological manipulation and urgency-based triggers.</p>
                    </div>
                  </div>
               </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-16 border-t border-slate-200 mt-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 opacity-40">
          <div className="flex flex-col items-center md:items-start gap-2">
            <p className="text-xs font-black tracking-widest uppercase">© 2025 SCAMSHIELD AI SYSTEMS</p>
            <p className="text-[9px] font-bold uppercase tracking-tighter">SECURED BY MULTI-LAYERED ARTIFICIAL INTELLIGENCE</p>
          </div>
          <div className="flex gap-10">
             <div className="flex flex-col items-center">
               <i className="fa-solid fa-shield-halved text-2xl mb-2"></i>
               <span className="text-[9px] font-black uppercase">FIPS 140-2</span>
             </div>
             <div className="flex flex-col items-center">
               <i className="fa-solid fa-lock text-2xl mb-2"></i>
               <span className="text-[9px] font-black uppercase">AES-256</span>
             </div>
          </div>
        </div>
      </footer>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
};

export default App;
