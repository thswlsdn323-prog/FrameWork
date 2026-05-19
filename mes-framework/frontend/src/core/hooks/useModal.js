import { useState } from 'react'

/**
 * 공통 모달 상태 훅
 * 등록/수정 모달에서 공통으로 사용
 */
const useModal = () => {
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState('create') // 'create' | 'edit' | 'view'
  const [selectedData, setSelectedData] = useState(null)

  const openCreate = () => {
    setMode('create')
    setSelectedData(null)
    setVisible(true)
  }

  const openEdit = (data) => {
    setMode('edit')
    setSelectedData(data)
    setVisible(true)
  }

  const openView = (data) => {
    setMode('view')
    setSelectedData(data)
    setVisible(true)
  }

  const close = () => {
    setVisible(false)
    setSelectedData(null)
  }

  return {
    visible,
    mode,
    selectedData,
    openCreate,
    openEdit,
    openView,
    close,
    isCreate: mode === 'create',
    isEdit: mode === 'edit',
    isView: mode === 'view',
  }
}

export default useModal
