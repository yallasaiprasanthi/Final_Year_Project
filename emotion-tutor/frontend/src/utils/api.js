import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// Retry logic — 3 attempts with exponential backoff
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const config = error.config
    if (!config || config.__retryCount >= 3) return Promise.reject(error)
    config.__retryCount = (config.__retryCount || 0) + 1
    await new Promise((r) => setTimeout(r, 500 * config.__retryCount))
    return api(config)
  }
)

export default api
