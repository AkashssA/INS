import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FileSearch, UploadCloud, File, CheckCircle, XCircle } from 'lucide-react';

const VerifyDocument = () => {
  const [file, setFile] = useState(null);
  const [signature, setSignature] = useState('');
  const [publicKey, setPublicKey] = useState('');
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

  const handleVerify = async () => {
    if (!file || !signature || !publicKey) {
      toast.error('Please provide file, signature, and public key');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('signature', signature);
    formData.append('publicKey', publicKey);

    try {
      const res = await api.post('/dsa/verify', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      if (res.data.isValid) {
        toast.success('Signature verified successfully!');
      } else {
        toast.error('Signature is invalid!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
      setResult({ isValid: false, message: 'Failed to verify. Invalid key/signature format.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <FileSearch className="mr-2 text-indigo-600" /> Verify Document
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">1. Upload Document</label>
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                  isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 bg-gray-50'
                }`}
              >
                <input {...getInputProps()} />
                <UploadCloud className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                {file ? (
                  <p className="text-indigo-600 font-medium flex items-center justify-center text-sm">
                    <File className="w-4 h-4 mr-1" /> {file.name}
                  </p>
                ) : (
                  <p className="text-gray-500 text-sm">Drag & drop or click</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">2. Paste Public Key (PEM format)</label>
              <textarea
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-xs font-mono bg-gray-50"
                placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">3. Paste Digital Signature</label>
              <textarea
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                rows={10}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-xs font-mono bg-gray-50"
                placeholder="Paste hex signature here..."
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={!file || !signature || !publicKey || loading}
              className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white ${
                !file || !signature || !publicKey || loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
              } transition-colors`}
            >
              {loading ? 'Verifying...' : 'Verify Signature'}
            </button>
          </div>
        </div>

        {result && (
          <div className={`mt-8 border rounded-xl p-6 flex flex-col items-center justify-center text-center ${
            result.isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          }`}>
            {result.isValid ? (
              <>
                <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-xl font-bold text-green-800 mb-2">Signature is Valid</h3>
                <p className="text-green-700">The document has not been tampered with and the signature matches the public key.</p>
              </>
            ) : (
              <>
                <XCircle className="w-16 h-16 text-red-500 mb-4" />
                <h3 className="text-xl font-bold text-red-800 mb-2">Verification Failed</h3>
                <p className="text-red-700">{result.message || 'The signature does not match the document and public key combination.'}</p>
              </>
            )}
            
            {result.fileHash && (
              <div className="mt-4 text-sm w-full text-left">
                <p className={`font-medium ${result.isValid ? 'text-green-800' : 'text-red-800'}`}>Computed Hash:</p>
                <p className={`break-all p-2 rounded font-mono text-xs mt-1 ${
                  result.isValid ? 'bg-white border border-green-100 text-green-600' : 'bg-white border border-red-100 text-red-600'
                }`}>
                  {result.fileHash}
                </p>
              </div>
            )}
            {result.executionTimeMs != null && (
              <p className="text-gray-500 text-xs mt-4">Execution time: {result.executionTimeMs} ms</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyDocument;
