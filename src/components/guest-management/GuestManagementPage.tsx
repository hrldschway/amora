import { useState, useEffect } from 'react'
import { useEvent } from '@/contexts/EventContext'
import { WeddingSetup } from './WeddingSetup'
import { FamilyManagement } from './FamilyManagement'
import { GuestManagement } from './GuestManagement'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

type ViewState = 'wedding-setup' | 'family-management' | 'guest-management'

interface GuestManagementPageState {
  view: ViewState
  selectedWeddingId: string | null
  selectedFamilyId: string | null
}

export function GuestManagementPage() {
  const { currentEvent, loading: eventLoading } = useEvent()
  
  const [state, setState] = useState<GuestManagementPageState>(() => ({
    view: 'family-management',
    selectedWeddingId: currentEvent?.event_id || null,
    selectedFamilyId: null,
  }))

  // Initialize with current event when available (only once)
  useEffect(() => {
    if (currentEvent && !state.selectedWeddingId) {
      setState(prev => ({
        ...prev,
        selectedWeddingId: currentEvent.event_id,
        view: 'family-management',
      }))
    }
  }, [currentEvent]) // Removed state.selectedWeddingId from dependencies

  const handleWeddingSelected = (weddingId: string) => {
    setState({
      view: 'family-management',
      selectedWeddingId: weddingId,
      selectedFamilyId: null,
    })
  }

  const handleFamilySelected = (familyId: string) => {
    setState(prev => ({
      ...prev,
      view: 'guest-management',
      selectedFamilyId: familyId,
    }))
  }

  const handleBackToFamilies = () => {
    setState(prev => ({
      ...prev,
      view: 'family-management',
      selectedFamilyId: null,
    }))
  }

  // Show loading state while checking for current event
  if (eventLoading) {
    return (
      <div className="h-full bg-[#1a1f2e] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  // Show event setup if no current event
  if (!currentEvent && state.view === 'family-management') {
    return (
      <div className="h-full bg-[#1a1f2e]">
        <div className="bg-[#252b3b] shadow-sm border-b border-gray-700/50">
          <div className="px-6 py-4">
            <h1 className="text-xl font-semibold text-white">Event Setup</h1>
          </div>
        </div>
        <div className="p-6">
          <WeddingSetup onWeddingSelected={handleWeddingSelected} />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full bg-[#1a1f2e]">
      {/* Content Area */}
      <div className="p-6">
        {state.view === 'wedding-setup' && (
          <WeddingSetup onWeddingSelected={handleWeddingSelected} />
        )}
        
        {state.view === 'family-management' && state.selectedWeddingId && (
          <FamilyManagement 
            weddingId={state.selectedWeddingId}
            onFamilySelected={handleFamilySelected}
          />
        )}
        
        {state.view === 'guest-management' && state.selectedFamilyId && (
          <GuestManagement 
            familyId={state.selectedFamilyId}
            onBack={handleBackToFamilies}
          />
        )}
      </div>
    </div>
  )
}