import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ShieldAlert, Upload, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const AttackSimulator = () => {
  const [originalFile, setOriginalFile] = useState(null);
  const [tamperedFile, setTamperedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    if (!originalFile || !tamperedFile) {
      toast.error('Please upload both files');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('originalFile', originalFile);
    formData.append('tamperedFile', tamperedFile);

    try {
      const res = await api.post('/dsa/simulate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      toast.success('Simulation complete');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100">
        <div className="flex items-center mb-6 text-red-600">
          <ShieldAlert className="w-8 h-8 mr-3" />
          <h2 className="text-2xl font-bold">Attack Simulation: Message Tampering</h2>
        </div>
        
        <p className="text-gray-600 mb-8 border-l-4 border-red-500 pl-4 bg-red-50 py-2">
          This module demonstrates how DSA prevents <strong>message tampering</strong>. 
          Upload an original file, and a slightly modified version. The system will sign the original, 
          then attempt to verify the modified file using the original signature.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="border border-gray-200 rounded-xl p-6 bg-gray-50">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
              <span className="bg-indigo-100 text-indigo-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">1</span>
              Original File
            </h3>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">{originalFile ? originalFile.name : 'Click to upload original'}</p>
              </div>
              <input type="file" className="hidden" onChange={(e) => setOriginalFile(e.target.files[0])} />
            </label>
          </div>

          <div className="border border-gray-200 rounded-xl p-6 bg-gray-50">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
              <span className="bg-red-100 text-red-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">2</span>
              Tampered File
            </h3>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-red-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-red-50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <AlertTriangle className="w-8 h-8 text-red-400 mb-2" />
                <p className="text-sm text-red-500">{tamperedFile ? tamperedFile.name : 'Click to upload tampered'}</p>
              </div>
              <input type="file" className="hidden" onChange={(e) => setTamperedFile(e.target.files[0])} />
            </label>
          </div>
        </div>

        <button
          onClick={handleSimulate}
          disabled={!originalFile || !tamperedFile || loading}
          className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white ${
            !originalFile || !tamperedFile || loading ? 'bg-red-300 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
          } transition-all duration-300`}
        >
          {loading ? 'Simulating Attack...' : 'Launch Simulation'}
        </button>

        {result && (
          <div className="mt-10 border rounded-2xl p-8 bg-gray-900 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 rounded-bl-full opacity-10"></div>
            <h3 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-4">Simulation Results</h3>
            
            <div className="space-y-6">
              <div>
                <p className="text-gray-400 text-sm mb-1 uppercase tracking-wider">1. Generated Signature (from Original File)</p>
                <p className="font-mono text-xs bg-gray-800 p-3 rounded border border-gray-700 text-indigo-300 break-all">
                  {result.originalSignature}
                </p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm mb-2 uppercase tracking-wider">2. Verification on Tampered File</p>
                <div className={`flex items-center p-4 rounded-xl border ${result.tamperedFileVerified ? 'bg-red-900/50 border-red-500' : 'bg-green-900/50 border-green-500'}`}>
                  {result.tamperedFileVerified ? (
                    <>
                      <XCircle className="w-10 h-10 text-red-400 mr-4" />
                      <div>
                        <p className="font-bold text-red-400 text-lg">ATTACK SUCCESSFUL (SYSTEM FAILED)</p>
                        <p className="text-sm text-gray-300">The system incorrectly verified a tampered document.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-10 h-10 text-green-400 mr-4" />
                      <div>
                        <p className="font-bold text-green-400 text-lg">ATTACK FAILED (SYSTEM SECURE)</p>
                        <p className="text-sm text-gray-300">DSA successfully detected the tampering. The signature is invalid for the modified document because the SHA-256 hash has completely changed.</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttackSimulator;
