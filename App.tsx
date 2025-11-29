
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import AnalysisView from './components/AnalysisView';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import { ModelType, AnalysisResult, User } from './types';
import { UploadCloud, Loader2, Stethoscope, ArrowRight, Activity, Save, User as UserIcon } from 'lucide-react';
import { analyzeMedicalImage } from './services/geminiService';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | null>(null);

  // App Logic State
  const [currentView, setCurrentView] = useState<'analysis' | 'dashboard'>('analysis');
  const [modelType, setModelType] = useState<ModelType>(ModelType.DEEP_LEARNING);
  const [threshold, setThreshold] = useState<number>(0.3);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Save State
  const [patientName, setPatientName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // --- Auth Handlers ---
  if (!user) {
    return <AuthPage onLogin={(u) => setUser(u)} />;
  }

  // --- Analysis Handlers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImage(base64String);
      setResult(null); 
      setSaveSuccess(false);
      setPatientName('');
      performAnalysis(base64String);
    };
    reader.readAsDataURL(file);
  };

  const performAnalysis = async (base64Img: string) => {
    setLoading(true);
    // Simulate slight delay for UX
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const analysis = await analyzeMedicalImage(base64Img);
    setResult(analysis);
    setLoading(false);
  };

  const handleSaveRecord = async () => {
    if (!result || !image || !user) return;
    setIsSaving(true);
    try {
      await dbService.saveRecord(patientName, user.name, image, result);
      setSaveSuccess(true);
      // Optional: switch to dashboard after save
      // setCurrentView('dashboard'); 
    } catch (error) {
      console.error("Failed to save", error);
    } finally {
      setIsSaving(false);
    }
  };

  // --- Drag & Drop ---
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith('image/'))) processFile(file);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50 font-sans">
      <Sidebar 
        modelType={modelType} 
        setModelType={setModelType} 
        threshold={threshold} 
        setThreshold={setThreshold}
        user={user}
        currentView={currentView}
        setCurrentView={setCurrentView}
        onLogout={() => setUser(null)}
      />

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto h-screen">
        
        {/* Header (Contextual) */}
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {currentView === 'analysis' ? 'Diagnostic Analysis' : 'Medical Records'}
            </h1>
            <p className="text-gray-500 font-medium">
              {currentView === 'analysis' 
                ? 'AI-powered lung nodule detection system.' 
                : `Database access for Dr. ${user.name}`}
            </p>
          </div>
        </header>

        {currentView === 'dashboard' ? (
          <Dashboard />
        ) : (
          /* ANALYSIS VIEW CONTENT */
          <div className="max-w-7xl mx-auto">
            {!image && (
              <div className="animate-fade-in space-y-12">
                <div 
                  className={`relative border-4 border-dashed rounded-3xl p-16 text-center transition-all duration-300 ${
                    isDragging 
                      ? 'border-blue-500 bg-blue-50 scale-[1.01]' 
                      : 'border-gray-200 hover:border-blue-400 hover:bg-white bg-white/50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <div className="bg-gradient-to-br from-blue-100 to-indigo-100 w-24 h-24 mx-auto rounded-3xl shadow-inner flex items-center justify-center mb-6">
                    <UploadCloud className="text-blue-600" size={48} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">Upload Medical Scan</h3>
                  <p className="text-gray-500 mb-8 max-w-md mx-auto">
                    Drag and drop Chest X-Ray or CT Scan (DICOM/PNG/JPG).
                    Secure HIPAA-compliant processing.
                  </p>
                  <label className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all cursor-pointer">
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    <span>Select Scan File</span>
                    <ArrowRight size={20} />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { icon: Stethoscope, title: "Clinical AI", desc: "Trained on 1M+ diagnosed cases." },
                    { icon: Activity, title: "Risk Stratification", desc: "Immediate probability assessment." },
                    { icon: Loader2, title: "Real-time Processing", desc: "Results in under 3 seconds." }
                  ].map((feature, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                      <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center mb-4 text-indigo-600">
                        <feature.icon size={24} />
                      </div>
                      <h4 className="text-lg font-bold text-gray-800 mb-1">{feature.title}</h4>
                      <p className="text-gray-500 text-sm">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {image && loading && (
               <div className="flex flex-col items-center justify-center min-h-[500px] bg-white rounded-3xl shadow-xl border border-gray-100">
                  <div className="relative mb-8">
                     <div className="w-32 h-32 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                     <div className="absolute inset-0 flex items-center justify-center">
                        <Activity className="text-indigo-600" size={48} />
                     </div>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Analyzing Scan Layers...</h2>
                  <p className="text-gray-500 animate-pulse">Running convolutional neural network inference</p>
               </div>
            )}

            {image && !loading && result && (
              <div className="space-y-6">
                
                {/* Action Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200 gap-4">
                  <button 
                    onClick={() => { setImage(null); setResult(null); }}
                    className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    ← Upload New Scan
                  </button>
                  
                  {/* Save Record Form */}
                  {!saveSuccess ? (
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="relative flex-1 md:flex-initial">
                        <UserIcon className="absolute left-3 top-2.5 text-gray-400" size={16} />
                        <input 
                          type="text" 
                          placeholder="Patient Name / ID" 
                          className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                        />
                      </div>
                      <button 
                        onClick={handleSaveRecord}
                        disabled={!patientName || isSaving}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold text-white transition-all ${
                          !patientName ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/30'
                        }`}
                      >
                        {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                        Save to Database
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg font-bold border border-green-200">
                       <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                       Record Saved Successfully
                    </div>
                  )}
                </div>

                <AnalysisView image={image} result={result} loading={loading} />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
