import { useState, useCallback } from 'react'
import { message } from 'antd'

/**
 * 공통 테이블 데이터 훅
 * 페이지네이션, 로딩, 검색 상태를 통합 관리
 */
const useTableData = (fetchFn, initialParams = {}) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
    showSizeChanger: true,
    showTotal: (total) => `총 ${total}건`,
    pageSizeOptions: ['10', '20', '50', '100'],
  })
  const [searchParams, setSearchParams] = useState(initialParams)

  const fetchData = useCallback(
    async (params = {}) => {
      setLoading(true)
      try {
        const mergedParams = {
          ...searchParams,
          ...params,
          page: params.page || pagination.current,
          pageSize: params.pageSize || pagination.pageSize,
        }
        const res = await fetchFn(mergedParams)
        setData(res.data?.list || res.data || [])
        setPagination((prev) => ({
          ...prev,
          current: mergedParams.page,
          total: res.data?.total || 0,
        }))
      } catch (error) {
        message.error(error.message || '데이터를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    },
    [fetchFn, searchParams, pagination.current, pagination.pageSize]
  )

  const handleTableChange = (paginationInfo) => {
    fetchData({
      page: paginationInfo.current,
      pageSize: paginationInfo.pageSize,
    })
  }

  const handleSearch = (params) => {
    setSearchParams(params)
    fetchData({ ...params, page: 1 })
  }

  const handleReset = () => {
    setSearchParams(initialParams)
    fetchData({ ...initialParams, page: 1 })
  }

  return {
    data,
    loading,
    pagination,
    fetchData,
    handleTableChange,
    handleSearch,
    handleReset,
  }
}

export default useTableData
