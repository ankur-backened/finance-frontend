import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [name, setName] = useState('')
  const [role, setRole] = useState('ADMIN')
  const navigate = useNavigate()

  const handleLogin = () => {
    if (!name.trim()) {
      alert('Please enter your name')
      return
    }
    localStorage.setItem('userName', name)
    localStorage.setItem('userRole', role)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#1a56a0] flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md">

        <h1 className="text-3xl font-bold text-blue-800 text-center mb-2">
          Zorvyn Finance
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Sign in to your dashboard
        </p>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Name
          </label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ADMIN">Admin (Full Access)</option>
            <option value="ANALYST">Analyst (View & Create Records)</option>
            <option value="VIEWER">Viewer (View Only)</option>
          </select>
        </div>

        <button
          onClick={handleLogin}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded-lg transition duration-200"
        >
          Sign In
        </button>

      </div>
    </div>
  )
}

export default Login