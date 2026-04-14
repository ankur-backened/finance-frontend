import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import API from '../api/axios'

function Records() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [form, setForm] = useState({
    amount: '',
    type: 'INCOME',
    category: '',
    date: '',
    notes: '',
    userId: 1
  })

  const navigate = useNavigate()
  const role = localStorage.getItem('userRole')

  useEffect(() => {
    if (!role) { navigate('/'); return }
    fetchRecords()
  }, [page])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const res = await API.get(`/api/records?page=${page}&size=10`)
      setRecords(res.data.records)
      setTotalPages(res.data.totalPages)
    } catch (err) {
      console.error('Failed to fetch records', err)
    } finally {
      setLoading(false)
    }
  }
  const handleSearch = async () => {
    if (!searchKeyword.trim()) { fetchRecords(); return }
    try {
      const res = await API.get(`/api/records/search?keyword=${searchKeyword}`, {
        headers: { 'X-User-Role': role }
      })
      setRecords(res.data)
    } catch (err) {
      console.error('Search failed', err)
    }
  }

  const handleFilter = async (type) => {
    setFilterType(type)
    if (!type) { fetchRecords(); return }
    try {
      const res = await API.get(`/api/records/filter?type=${type}`, {
        headers: { 'X-User-Role': role }
      })
      setRecords(res.data)
    } catch (err) {
      console.error('Filter failed', err)
    }
  }

  const handleSubmit = async () => {
    if (!form.amount || !form.category || !form.date) {
      alert('Amount, category and date are required')
      return
    }
    try {
      if (editRecord) {
        await API.put(`/api/records/${editRecord.id}`, form, {
          headers: { 'X-User-Role': role }
        })
      } else {
        await API.post('/api/records', form, {
          headers: { 'X-User-Role': role }
        })
      }
      setShowForm(false)
      setEditRecord(null)
      setForm({ amount: '', type: 'INCOME', category: '', date: '', notes: '', userId: 1 })
      fetchRecords()
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong')
    }
  }

  const handleEdit = (record) => {
    setEditRecord(record)
    setForm({
      amount: record.amount,
      type: record.type,
      category: record.category,
      date: record.date,
      notes: record.notes || '',
      userId: record.userId
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return
    try {
      await API.delete(`/api/records/${id}`, {
        headers: { 'X-User-Role': role }
      })
      fetchRecords()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Financial Records</h2>
          {(role === 'ADMIN' || role === 'ANALYST') && (
            <button
              onClick={() => { setShowForm(true); setEditRecord(null) }}
              className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition"
            >
              + Add Record
            </button>
          )}
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow p-4 mb-6 flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Search by category or notes..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
          >
            Search
          </button>

          <select
            value={filterType}
            onChange={(e) => handleFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="INCOME">Income Only</option>
            <option value="EXPENSE">Expense Only</option>
          </select>

          <button
            onClick={() => { setSearchKeyword(''); setFilterType(''); fetchRecords() }}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Clear Filters
          </button>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              {editRecord ? 'Edit Record' : 'Add New Record'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Amount</label>
                <input
                  type="number"
                  placeholder="Amount"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Category</label>
                <input
                  type="text"
                  placeholder="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Notes (optional)</label>
                <input
                  type="text"
                  placeholder="Notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">User ID</label>
                <input
                  type="number"
                  placeholder="User ID"
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleSubmit}
                className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition"
              >
                {editRecord ? 'Update' : 'Save'}
              </button>
              <button
                onClick={() => { setShowForm(false); setEditRecord(null) }}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg text-sm font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Records Table */}
        <div className="bg-white rounded-xl shadow p-6">
          {loading ? (
            <p className="text-gray-400 text-sm">Loading records...</p>
          ) : records.length === 0 ? (
            <p className="text-gray-400 text-sm">No records found.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Category</th>
                      <th className="pb-3 pr-4">Type</th>
                      <th className="pb-3 pr-4">Amount</th>
                      <th className="pb-3 pr-4">Notes</th>
                      <th className="pb-3 pr-4">User</th>
                      {(role === 'ADMIN' || role === 'ANALYST') && (
                        <th className="pb-3">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map(record => (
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
                        <td className="py-3 pr-4 text-gray-500">{record.notes || '—'}</td>
                        <td className="py-3 pr-4 text-gray-600">{record.userName}</td>
                        {(role === 'ADMIN' || role === 'ANALYST') && (
                          <td className="py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(record)}
                                className="text-blue-600 hover:underline text-xs"
                              >
                                Edit
                              </button>
                              {role === 'ADMIN' && (
                                <button
                                  onClick={() => handleDelete(record.id)}
                                  className="text-red-500 hover:underline text-xs"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex justify-between items-center mt-4">
                <button
                  onClick={() => setPage(p => Math.max(p - 1, 0))}
                  disabled={page === 0}
                  className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-500">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(p + 1, totalPages - 1))}
                  disabled={page >= totalPages - 1}
                  className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  )
}

export default Records