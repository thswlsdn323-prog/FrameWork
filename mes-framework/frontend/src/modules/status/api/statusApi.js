import ApiService from '@core/api/apiService'
export const productionStatusApi = new ApiService('/status/production')
export const stockStatusApi = new ApiService('/status/stock')
