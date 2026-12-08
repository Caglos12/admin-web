import { useState } from 'react'
import { useNavigate } from 'react-router'
import { userPaths } from '../domain/user.types'
import { useDeleteUser, useToggleUserStatus, useUser } from './users.queries'

export function useUserDetail(id: number | undefined) {
  const navigate = useNavigate()
  const query = useUser(id)
  const toggleStatus = useToggleUserStatus()
  const deleteUser = useDeleteUser()
  const [confirmDelete, setConfirmDelete] = useState(false)

  return {
    query,
    toggleStatus: () => query.data && toggleStatus.mutate({ id: query.data.id, isActive: !query.data.is_active }),
    isToggling: toggleStatus.isPending,
    confirmDelete,
    setConfirmDelete,
    remove: () =>
      query.data &&
      deleteUser.mutate(query.data.id, {
        onSuccess: () => navigate(userPaths.list, { replace: true }),
        onSettled: () => setConfirmDelete(false),
      }),
    isDeleting: deleteUser.isPending,
  }
}
