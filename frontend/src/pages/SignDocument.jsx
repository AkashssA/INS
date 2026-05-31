import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FileSignature, UploadCloud, File, Download } from 'lucide-react';

const SignDocument = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback(acceptedFiles => {
    setFile(acceptedFiles[0]);
    setResult(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1
  });

  const handleSign = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/dsa/sign', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      toast.success('Document signed successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error signing document');
    } finally {
      setLoading(false);
    }
  };

  const downloadSignature = () => {
    if (!result) return;
    const blob = new Blob([result.signature], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name}.sig`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <FileSignature className="mr-2 text-indigo-600" /> Sign Document
        </h2>
        
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          {file ? (
            <p className="text-indigo-600 font-medium flex items-center justify-center">
              <File className="w-4 h-4 mr-2" /> {file.name}
            </p>
          ) : (
            <p className="text-gray-500">Drag & drop a file here, or click to select one</p>
          )}
        </div>

        <button
          onClick={handleSign}
          disabled={!file || loading}
          className={`mt-6 w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white ${
            !file || loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
          } transition-colors`}
        >
          {loading ? 'Signing...' : 'Sign Document'}
        </button>

        {result && (
          <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-4">Success!</h3>
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-gray-700">SHA-256 Hash:</p>
                <p className="break-all bg-white p-2 rounded border border-green-100 text-gray-600 font-mono text-xs mt-1">
                  {result.fileHash}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Digital Signature (DSA):</p>
                <div className="relative mt-1">
                  <pre className="break-all whitespace-pre-wrap bg-gray-900 text-green-400 p-4 rounded-lg border border-gray-800 font-mono text-xs max-h-40 overflow-y-auto">
                    {result.signature}
                  </pre>
                  <button 
                    onClick={downloadSignature}
                    className="absolute top-2 right-2 bg-gray-800 text-white p-1.5 rounded hover:bg-gray-700 transition"
                    title="Download Signature File"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-gray-500 text-xs mt-2">Execution time: {result.executionTimeMs} ms</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SignDocument;
