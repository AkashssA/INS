import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const Performance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await api.get('/logs/performance');
        setData(res.data);
      } catch (err) {
        toast.error('Failed to load performance metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchPerformance();
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  const avgData = [
    {
      name: 'Average Time (ms)',
      Sign: data?.averageSignTimeMs || 0,
      Verify: data?.averageVerifyTimeMs || 0,
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <Activity className="mr-2 text-indigo-600" /> Performance Analytics
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center">
            <p className="text-indigo-600 font-semibold mb-2">Total Operations</p>
            <p className="text-4xl font-bold text-indigo-900">{data?.totalLogs || 0}</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-xl p-6 text-center">
            <p className="text-green-600 font-semibold mb-2">Avg Signing Time</p>
            <p className="text-4xl font-bold text-green-900">{data?.averageSignTimeMs?.toFixed(2) || 0} <span className="text-lg">ms</span></p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-center">
            <p className="text-blue-600 font-semibold mb-2">Avg Verification Time</p>
            <p className="text-4xl font-bold text-blue-900">{data?.averageVerifyTimeMs?.toFixed(2) || 0} <span className="text-lg">ms</span></p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-6 text-center">Average Time Comparison</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={avgData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Legend />
                  <Bar dataKey="Sign" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Verify" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm text-gray-500 text-center mt-4">Comparing average milliseconds taken for DSA signing vs verification.</p>
          </div>

          <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-6 text-center">Operation History</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.chartData || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="time" stroke="#6366f1" activeDot={{ r: 8 }} name="Execution Time (ms)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-sm text-gray-500 text-center mt-4">Execution time trend over recent operations.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Performance;
