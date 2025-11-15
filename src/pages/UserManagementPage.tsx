import { useState, useEffect } from 'react'
import { useEvent } from '@/contexts/EventContext'
import { fetchUsersForEvent, inviteUser, removeUserFromEvent, updateUserRole, UserProfile } from '@/services/userService'
import { Button, Input, Alert, LoadingSpinner, Modal } from '@/components/ui'

export function UserManagementPage() {
  const { currentEvent } = useEvent()
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Invite form state
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [inviting, setInviting] = useState(false)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (currentEvent) {
      loadUsers()
    }
  }, [currentEvent])

  const loadUsers = async () => {
    if (!currentEvent) return
    
    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await fetchUsersForEvent(currentEvent.event_id)

    if (fetchError) {
      setError('Failed to load users')
      console.error(fetchError)
    } else {
      setUsers(data || [])
    }

    setLoading(false)
  }

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!inviteEmail || !currentEvent) {
      setInviteError('Email and event are required')
      return
    }

    setInviting(true)
    setInviteError(null)
    setInviteSuccess(null)

    const { data, error: inviteError } = await inviteUser({
      email: inviteEmail,
      eventId: currentEvent.event_id,
      role: inviteRole
    })

    setInviting(false)

    if (inviteError) {
      setInviteError(typeof inviteError === 'string' ? inviteError : 'Failed to invite user. Please try again.')
    } else {
      const signupLink = data?.signupLink || window.location.origin + '/signup'
      setInviteSuccess(
        `Invitation created! Share this signup link with ${inviteEmail}: ${signupLink}`
      )
      setInviteEmail('')
      setInviteRole('member')
      
      // Auto-close after 10 seconds to give time to copy the link
      setTimeout(() => {
        setShowInviteModal(false)
        setInviteSuccess(null)
        loadUsers()
      }, 10000)
    }
  }

  const handleRemoveUser = async (userId: string) => {
    if (!currentEvent) return
    
    if (!confirm('Are you sure you want to remove this user from the event?')) {
      return
    }

    const { error: removeError } = await removeUserFromEvent(userId, currentEvent.event_id)

    if (removeError) {
      setError('Failed to remove user')
    } else {
      setSuccess('User removed successfully')
      loadUsers()
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!currentEvent) return
    
    const { error: updateError } = await updateUserRole(userId, currentEvent.event_id, newRole)

    if (updateError) {
      setError('Failed to update user role')
    } else {
      setSuccess('User role updated')
      loadUsers()
    }
  }

  if (loading) {
    return (
      <div className="h-full bg-[#1a1f2e] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="h-full bg-[#1a1f2e]">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">User Management</h1>
            <p className="text-gray-400">Manage users and their access to events</p>
          </div>
          <Button onClick={() => setShowInviteModal(true)}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Invite User
          </Button>
        </div>

        {/* Alerts */}
        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" className="mb-4">
            {success}
          </Alert>
        )}

        {/* Users List */}
        <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1f2e] border-b border-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Joined Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                      No users found. Invite users to get started.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.user_id} className="hover:bg-[#2a303e] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-[#e05d38] flex items-center justify-center text-white font-semibold">
                            {user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-white">{user.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-300">{user.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={user.event_role}
                          onChange={(e) => handleRoleChange(user.user_id, e.target.value)}
                          className="text-sm px-3 py-1.5 rounded bg-[#1a1f2e] text-gray-300 border border-gray-700 focus:border-[#e05d38] focus:outline-none"
                        >
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                          <option value="member">Member</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-400">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleRemoveUser(user.user_id)}
                          className="text-red-400 hover:text-red-300 transition-colors text-sm font-medium"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invite Modal */}
        {showInviteModal && (
          <Modal
            title="Invite User"
            isOpen={showInviteModal}
            onClose={() => {
              setShowInviteModal(false)
              setInviteEmail('')
              setInviteRole('member')
              setInviteError(null)
              setInviteSuccess(null)
            }}
          >
            <form onSubmit={handleInviteUser} className="space-y-4">
              {/* Modal Alerts */}
              {inviteError && (
                <Alert variant="error" className="mb-4">
                  {inviteError}
                </Alert>
              )}
              {inviteSuccess && (
                <Alert variant="success" className="mb-4">
                  {inviteSuccess}
                </Alert>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                  disabled={inviting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Event
                </label>
                <div className="w-full px-4 py-2 rounded-lg bg-[#1a1f2e] text-white border border-gray-700">
                  {currentEvent?.event_name || 'No event selected'}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  User will be added to the current event
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-[#1a1f2e] text-white border border-gray-700 focus:border-[#e05d38] focus:outline-none"
                  disabled={inviting}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Members can view, Admins can edit, Owners have full control
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowInviteModal(false)
                    setInviteEmail('')
                    setInviteRole('member')
                    setInviteError(null)
                    setInviteSuccess(null)
                  }}
                  disabled={inviting}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={inviting} className="flex-1">
                  {inviting ? 'Creating...' : 'Send Invitation'}
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  )
}
