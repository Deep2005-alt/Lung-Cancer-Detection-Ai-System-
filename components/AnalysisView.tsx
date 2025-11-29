
import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { AlertTriangle, CheckCircle, Info, Activity, Maximize, Target, Percent, Layers, EyeOff } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';

interface AnalysisViewProps {
  image: string;
  result: AnalysisResult;
  loading: boolean;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ image, result }) => {
  const [showHeatmap, setShowHeatmap] = useState(true);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-red-500 bg-red-50 border-red-200';
      case 'Moderate': return 'text-orange-500 bg-orange-50 border-orange-200';
      case 'Low': return 'text-blue-500 bg-blue-50 border-blue-200';
      default: return 'text-green-500 bg-green-50 border-green-200';
    }
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'High': return 'bg-red-500 shadow-red-500/30';
      case 'Moderate': return 'bg-orange-500 shadow-orange-500/30';
      case 'Low': return 'bg-blue-500 shadow-blue-500/30';
      default: return 'bg-green-500 shadow-green-500/30';
    }
  };

  const radarData = [
    { subject: 'Confidence', A: result.confidence, fullMark: 100 },
    { subject: 'Risk', A: result.riskLevel === 'High' ? 90 : result.riskLevel === 'Moderate' ? 60 : 20, fullMark: 100 },
    { subject: 'Area', A: result.affectedAreaPercentage * 3, fullMark: 100 }, // Scale for visibility
    { subject: 'Quality', A: 95, fullMark: 100 },
    { subject: 'Clarity', A: 88, fullMark: 100 },
  ];

  const pieData = [
    { name: 'Affected', value: result.affectedAreaPercentage },
    { name: 'Healthy', value: 100 - result.affectedAreaPercentage },
  ];
  
  const COLORS = result.riskLevel === 'High' ? ['#ef4444', '#e5e7eb'] : ['#3b82f6', '#e5e7eb'];

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Risk Level Card */}
        <div className={`p-6 rounded-2xl border-2 flex flex-col items-center justify-center text-center shadow-sm transition-transform hover:-translate-y-1 ${getRiskColor(result.riskLevel)}`}>
          <div className="mb-2">
            {result.riskLevel === 'High' ? <AlertTriangle size={32} /> : <CheckCircle size={32} />}
          </div>
          <h3 className="text-sm font-semibold uppercase tracking-wider opacity-80">Risk Level</h3>
          <p className="text-3xl font-bold mt-1">{result.riskLevel}</p>
        </div>

        {/* Confidence Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg shadow-blue-500/5 flex flex-col items-center justify-center text-center transition-transform hover:-translate-y-1">
          <Activity className="text-blue-500 mb-2" size={32} />
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Confidence</h3>
          <p className="text-3xl font-bold text-gray-800 mt-1">{result.confidence.toFixed(1)}%</p>
        </div>

        {/* Affected Area Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg shadow-purple-500/5 flex flex-col items-center justify-center text-center transition-transform hover:-translate-y-1">
          <Maximize className="text-purple-500 mb-2" size={32} />
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Affected Area</h3>
          <p className="text-3xl font-bold text-gray-800 mt-1">{result.affectedAreaPercentage.toFixed(1)}%</p>
        </div>

        {/* Detected Pixels Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg shadow-pink-500/5 flex flex-col items-center justify-center text-center transition-transform hover:-translate-y-1">
          <Target className="text-pink-500 mb-2" size={32} />
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Detected Regions</h3>
          <p className="text-3xl font-bold text-gray-800 mt-1">{result.nodulesDetected ? 'Yes' : 'No'}</p>
        </div>
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left: Images & Visuals */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span> Scan Visualization
              </h3>
              <button 
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                  showHeatmap ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {showHeatmap ? <><Layers size={14} /> Heatmap On</> : <><EyeOff size={14} /> Heatmap Off</>}
              </button>
            </div>
            
            {/* Image Container */}
            <div className="relative rounded-xl overflow-hidden bg-black border border-gray-200 w-full">
              <img src={image} alt="Medical Scan" className="w-full h-auto block" />
              
              {/* Heatmap Overlay */}
              {showHeatmap && result.heatmapPoints && result.heatmapPoints.map((point, index) => (
                <div
                  key={index}
                  className="absolute rounded-full blur-xl pointer-events-none mix-blend-screen"
                  style={{
                    left: `${point.x * 100}%`,
                    top: `${point.y * 100}%`,
                    width: '25%', // Size of the glow
                    height: '25%',
                    transform: 'translate(-50%, -50%)',
                    background: `radial-gradient(circle, rgba(255, 50, 50, ${point.intensity}) 0%, rgba(255, 0, 0, 0) 70%)`
                  }}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-4">
                 <p className="text-white text-sm font-medium">Resolution: High Definition Medical Imaging</p>
              </div>
            </div>
             <p className="text-xs text-gray-400 mt-2 text-center flex items-center justify-center gap-1">
                <Info size={12} /> Heatmap indicates regions of high AI attention/suspicion (Grad-CAM Simulation)
             </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
             <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span> Metrics Visualization
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Scan Metrics" dataKey="A" stroke="#6366f1" fill="#818cf8" fillOpacity={0.6} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Text Report & Charts */}
        <div className="space-y-6">
          
          {/* AI Report */}
          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span> AI Diagnostic Report
              </h3>
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold text-white shadow-lg ${getRiskBadgeColor(result.riskLevel)}`}>
                {result.riskLevel} Risk
              </span>
            </div>
            
            <div className="prose prose-blue max-w-none">
              <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h4 className="text-sm font-bold text-gray-500 uppercase mb-2">Findings</h4>
                <p className="text-gray-700 leading-relaxed">{result.description}</p>
              </div>
              
              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <h4 className="text-sm font-bold text-blue-500 uppercase mb-2">Recommendation</h4>
                <p className="text-blue-800 font-medium leading-relaxed">{result.recommendation}</p>
              </div>
            </div>
          </div>

          {/* Area Distribution */}
          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 flex items-center justify-between">
             <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">Tissue Distribution</h3>
                <p className="text-sm text-gray-500">Affected vs Healthy Lung Tissue</p>
             </div>
             <div className="h-32 w-32 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={55}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Percent size={16} className="text-gray-400" />
                </div>
             </div>
          </div>

          {/* Disclaimer */}
           <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-800 flex gap-3 items-start">
            <Info className="shrink-0 mt-0.5" size={18} />
            <p className="text-xs leading-relaxed">
              <strong>Medical Disclaimer:</strong> This is an educational AI tool for research purposes only. 
              It is NOT intended for clinical diagnosis. Always consult a qualified healthcare professional.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
