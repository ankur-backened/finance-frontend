import { useNavigate, useLocation } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const role = localStorage.getItem('userRole')
  const name = localStorage.getItem('userName')

  const handleLogout = () => {
    localStorage.removeItem('userName')
    localStorage.removeItem('userRole')
    navigate('/')
  }

  const isActive = (path) =>
    location.pathname === path
      ? 'bg-blue-800 text-white'
      : 'text-blue-100 hover:bg-blue-800 hover:text-white'

  return (
    <nav className="bg-blue-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

        <h1 className="text-white font-bold text-xl">
          Zorvyn Finance
        </h1>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${isActive('/dashboard')}`}
          >
            Dashboard
          </button>

          <button
            onClick={() => navigate('/records')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${isActive('/records')}`}
          >
            Records
          </button>

          {role === 'ADMIN' && (
            <button
              onClick={() => navigate('/users')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${isActive('/users')}`}
            >
              Users
            </button>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-blue-100 text-sm">
             {name} <span className="font-semibold text-white">({role})</span>      
                 </span>
          <button
            onClick={handleLogout}
            className="bg-white text-blue-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition duration-200"
          >
            Logout
          </button>
        </div>

      </div>
    </nav>
  )
}

export default Navbar