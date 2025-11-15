import { useAuth } from '@/contexts/AuthContext'
import { useEvent } from '@/contexts/EventContext'

export function AdminHeader() {
  const { user, signOut } = useAuth()
  const { currentEvent } = useEvent()

  return (
    <header className="bg-[#252b3b] border-b border-gray-700/50 sticky top-0 z-40">
      <div className="px-6 py-4 flex items-center justify-between">
        {/* Event Name - Left Side */}
        <div className="flex items-center gap-3">
          {currentEvent && (
            <>
              <div className="w-8 h-8 rounded-full bg-[#e05d38] flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">{currentEvent.event_name}</h1>
                <p className="text-xs text-gray-400">Event Management</p>
              </div>
            </>
          )}
          {!currentEvent && (
            <div>
              <h1 className="text-lg font-semibold text-white">amora</h1>
              <p className="text-xs text-gray-400">Event Management</p>
            </div>
          )}
        </div>

        {/* User Info & Sign Out - Right Side */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#e05d38] flex items-center justify-center text-white font-semibold">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-white">{user?.email || 'User'}</p>
              <p className="text-xs text-gray-400">Organizer</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:bg-[#2a303e] hover:text-gray-200 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  )
}
