import { useState } from 'react'
import { WeddingSetup } from './WeddingSetup'
import { FamilyManagement } from './FamilyManagement'
import { GuestManagement } from './GuestManagement'

type ViewState = 'wedding-setup' | 'family-management' | 'guest-management'

interface GuestManagementPageState {
  view: ViewState
  selectedWeddingId: string | null
  selectedFamilyId: string | null
}

export function GuestManagementPage() {
  const [state, setState] = useState<GuestManagementPageState>({
    view: 'wedding-setup',
    selectedWeddingId: null,
    selectedFamilyId: null,
  })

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

  const handleBackToWeddings = () => {
    setState({
      view: 'wedding-setup',
      selectedWeddingId: null,
      selectedFamilyId: null,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={handleBackToWeddings}
                className="text-xl font-serif font-semibold text-gray-900 hover:text-primary-600 transition-colors"
              >
                Wedding E-Invitations
              </button>
              
              {/* Breadcrumb */}
              <div className="ml-6 flex items-center space-x-2 text-sm text-gray-500">
                <span>Guest Management</span>
                {state.view !== 'wedding-setup' && (
                  <>
                    <span>›</span>
                    <span>Families</span>
                  </>
                )}
                {state.view === 'guest-management' && (
                  <>
                    <span>›</span>
                    <span>Guests</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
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
      </main>
    </div>
  )
}