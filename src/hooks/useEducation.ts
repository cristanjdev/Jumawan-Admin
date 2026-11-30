import { useEffect } from 'react'
import { useEducationStore } from '@/stores/useEducationStore'
import { loadOnce } from '@/lib/loadOnce'

export const useEducation = () => {
  const store = useEducationStore()

  useEffect(() => {
    loadOnce('education', [], store.fetchEducation, () => !!useEducationStore.getState().error)
  }, [])

  return {
    education: store.education,
    isLoading: store.loading,
    error: store.error,
    create: store.createEducation,
    update: store.updateEducation,
    remove: store.deleteEducation,
  }
}
