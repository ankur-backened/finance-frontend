import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8080',
})

// automatically attach role header to every request
API.interceptors.request.use((config) => {
  const role = localStorage.getItem('userRole')
  if (role) {
    config.headers['X-User-Role'] = role
  }
  return config
})

export default API