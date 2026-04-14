import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import Navbar from '../components/Navbar'
import API from '../api/axios'

function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [monthlyTrends, setMonthlyTrends] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const role = localStorage.getItem('userRole')

  useEffect(() => {
    if (!role) {
      navigate('/')
      return
    }
    fetchData()
  }, [])
/*
  const fetchData = async () => {
    
    try {
      const [summaryRes, trendsRes] = await Promise.all([
        API.get('/api/dashboard/summary', {
          headers: { 'X-User-Role': role }
        }),
        API.get('/api/dashboard/monthly-trends', {
          headers: { 'X-User-Role': role }
        })
      ])
      setSummary(summaryRes.data)

      // format monthly trends for chart
      const formatted = {}
      trendsRes.data.forEach(item => {
        const key = `${item.month}/${item.year}`
        if (!formatted[key]) formatted[key] = { month: key, INCOME: 0, EXPENSE: 0 }
        formatted[key][item.type] = item.total
      })
      setMonthlyTrends(Object.values(formatted))
    } catch (err) {
      console.error('Failed to fetch dashboard data', err)
    } finally {
      setLoading(false)
    }
}
    */

/*
   const fetchData = async () => {
    try {
      const summaryRes = await API.get('/api/dashboard/summary')
      console.log('Summary data:', summaryRes.data)
      setSummary(summaryRes.data)

      const trendsRes = await API.get('/api/dashboard/monthly-trends')
      console.log('Trends data:', trendsRes.data)

      const formatted = {}
      trendsRes.data.forEach(item => {
        const key = `${item.month}/${item.year}`
        if (!formatted[key]) formatted[key] = { month: key, INCOME: 0, EXPENSE: 0 }
        formatted[key][item.type] = item.total
      })
      setMonthlyTrends(Object.values(formatted))
    } catch (err) {
      alert('Error: ' + err.message + ' | ' + (err.response?.data?.message || ''))
    } finally {
      setLoading(false)
    }
  }
  */
const fetchData = async () => {
    try {
      const [summaryRes, trendsRes] = await Promise.all([
        API.get('/api/dashboard/summary'),
        API.get('/api/dashboard/monthly-trends')
      ])
      setSummary(summaryRes.data)

      const formatted = {}
      trendsRes.data.forEach(item => {
        const key = `${item.month}/${item.year}`
        if (!formatted[key]) formatted[key] = { month: key, INCOME: 0, EXPENSE: 0 }
        formatted[key][item.type] = item.total
      })
      setMonthlyTrends(Object.values(formatted))
    } catch (err) {
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Financial Overview
        </h2>

        {/* Summary Cards */}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <p className="text-sm text-gray-500 mb-1">Total Income</p>
            <p className="text-3xl font-bold text-green-600">
              ₹{summary?.totalIncome?.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-red-500">
            <p className="text-sm text-gray-500 mb-1">Total Expense</p>
            <p className="text-3xl font-bold text-red-500">
              ₹{summary?.totalExpense?.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <p className="text-sm text-gray-500 mb-1">Net Balance</p>
            <p className={`text-3xl font-bold ${summary?.netBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              ₹{summary?.netBalance?.toLocaleString()}
            </p>
          </div>

        </div>

        {/* Chart and Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          {/* Bar Chart */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Monthly Trends
            </h3>
            {monthlyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="INCOME" fill="#22c55e" />
                  <Bar dataKey="EXPENSE" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm">No trend data available</p>
            )}
          </div>

          {/* Category Wise */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Category Wise Totals
            </h3>
            {summary?.categoryWiseTotals && Object.keys(summary.categoryWiseTotals).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(summary.categoryWiseTotals).map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between items-center border-b pb-2">
                    <span className="text-sm text-gray-600">{cat}</span>
                    <span className="text-sm font-semibold text-gray-800">
                      ₹{amount?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No category data available</p>
            )}
          </div>

        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Recent Transactions
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Notes</th>
                </tr>
              </thead>
              <tbody>
                {summary?.recentTransactions?.map(record => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 pr-4 text-gray-600">{record.date}</td>
                    <td className="py-3 pr-4 text-gray-800">{record.category}</td>
                    <td className="py-3 pr-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${record.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {record.type}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-gray-800">
                      ₹{record.amount?.toLocaleString()}
                    </td>
                    <td className="py-3 text-gray-500">{record.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard