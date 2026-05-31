import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Key, History, Clock, FileText, CheckCircle, XCircle, Trash2 } from 'lucide-react';

const Dashboard = () => {
  const [keyStatus, setKeyStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [keyRes, histRes] = await Promise.all([
        api.get('/keys/status'),
        api.get('/logs/history')
      ]);
      setKeyStatus(keyRes.data);
      setHistory(histRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const generateKeys = async () => {
    try {
      const res = await api.post('/keys/generate');
      toast.success(res.data.message);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate keys');
    }
  };

  const clearHistory = async () => {
    if (window.confirm("Are you sure you want to delete all your activity history?")) {
      try {
        await api.delete('/logs/history');
        toast.success('History cleared successfully');
        setHistory([]);
      } catch (err) {
        toast.error('Failed to clear history');
      }
    }
  };

  const deleteLog = async (id) => {
    try {
      await api.delete(`/logs/history/${id}`);
      setHistory(history.filter(log => log._id !== id));
      toast.success('Log entry deleted successfully');
    } catch (err) {
      toast.error('Failed to delete log entry');
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Key className="mr-2 text-indigo-600" /> Cryptographic Keys
          </h2>
          {keyStatus?.hasKeys ? (
            <span className="px-4 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-semibold flex items-center">
              <CheckCircle className="w-4 h-4 mr-1" /> Active
            </span>
          ) : (
            <span className="px-4 py-1.5 bg-red-100 text-red-800 rounded-full text-sm font-semibold flex items-center">
              <XCircle className="w-4 h-4 mr-1" /> Missing
            </span>
          )}
        </div>

        {keyStatus?.hasKeys ? (
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <p className="text-sm text-gray-500 mb-2">Your Public Key (DSA 2048-bit)</p>
            <pre className="text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto shadow-inner">
              {keyStatus.publicKey}
            </pre>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">You need to generate a DSA key pair before you can sign documents.</p>
            <button
              onClick={generateKeys}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl shadow hover:bg-indigo-700 transition font-medium flex items-center mx-auto"
            >
              <Key className="mr-2" /> Generate Key Pair
            </button>
          </div>
        )}
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <History className="mr-2 text-indigo-600" /> Activity History
          </h2>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg flex items-center transition font-medium"
            >
              <Trash2 className="w-4 h-4 mr-2" /> Clear History
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No activity recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-gray-400" />
                      {log.filename}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.action}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        log.status === 'SUCCESS' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.executionTimeMs} ms
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        onClick={() => deleteLog(log._id)} 
                        className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-full transition-colors"
                        title="Delete log"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
