import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { invitationService, type InvitationData } from '@/services/invitationService'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { RsvpForm } from './RsvpForm'
import { format } from 'date-fns'

export function InvitationPage() {
  const { token } = useParams<{ token: string }>()
  const [invitation, setInvitation] = useState<InvitationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [showRsvpForm, setShowRsvpForm] = useState(false)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right')

  const totalSlides = 4

  useEffect(() => {
    if (token) {
      loadInvitation()
    }
  }, [token])

  const loadInvitation = async () => {
    try {
      setLoading(true)
      setError(null)
      
      if (!token) {
        setError('Invalid invitation link')
        return
      }

      const data = await invitationService.getInvitationByToken(token)
      
      if (!data) {
        setError('Invitation not found or expired')
        return
      }

      setInvitation(data)
    } catch (err) {
      setError('Failed to load invitation')
    } finally {
      setLoading(false)
    }
  }

  const nextSlide = () => {
    setSlideDirection('right')
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setSlideDirection('left')
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const goToSlide = (index: number) => {
    setSlideDirection(index > currentSlide ? 'right' : 'left')
    setCurrentSlide(index)
  }

  if (loading) {
    return (
      <div className="min-h-screen wedding-gradient flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen wedding-gradient flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <div className="p-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Invitation Not Found
            </h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <p className="text-sm text-gray-500">
              Please check your invitation link or contact the wedding hosts.
            </p>
          </div>
        </Card>
      </div>
    )
  }

  const { wedding, family, guests, currentRsvp } = invitation
  const hasResponded = !!currentRsvp

  // Sample sponsors data (in real app, this would come from the database)
  const primarySponsors = [
    { name: 'Mr. & Mrs. John Doe', role: 'Principal Sponsors' },
    { name: 'Mr. & Mrs. Robert Smith', role: 'Principal Sponsors' },
    { name: 'Mr. & Mrs. Michael Johnson', role: 'Principal Sponsors' },
    { name: 'Mr. & Mrs. David Wilson', role: 'Principal Sponsors' },
  ]

  const secondarySponsors = {
    bestMan: 'James Anderson',
    maidOfHonor: 'Sarah Thompson',
    groomsmen: ['Mark Davis', 'Paul Martinez', 'Chris Garcia'],
    bridesmaids: ['Emily Rodriguez', 'Lisa Martinez', 'Jessica Lee'],
    ringBearer: 'Tommy Wilson',
    flowerGirl: 'Emma Brown',
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 overflow-hidden relative">
      {/* Decorative Floral Elements */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Top Left Flower */}
        <div className="absolute top-0 left-0 w-64 h-64 opacity-20 animate-float">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 72, 144, 216, 288].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-40"
                  rx="25"
                  ry="40"
                  fill="#f43f5e"
                  opacity="0.6"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="15" fill="#fbbf24" />
            </g>
          </svg>
        </div>

        {/* Top Right Flower */}
        <div className="absolute top-10 right-10 w-48 h-48 opacity-15 animate-float-delayed">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-35"
                  rx="20"
                  ry="35"
                  fill="#ec4899"
                  opacity="0.7"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="12" fill="#fef3c7" />
            </g>
          </svg>
        </div>

        {/* Bottom Left Flower */}
        <div className="absolute bottom-20 left-20 w-56 h-56 opacity-15 animate-float">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 72, 144, 216, 288].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-45"
                  rx="28"
                  ry="45"
                  fill="#be185d"
                  opacity="0.5"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="18" fill="#fde047" />
            </g>
          </svg>
        </div>

        {/* Bottom Right Flower */}
        <div className="absolute bottom-0 right-0 w-72 h-72 opacity-10 animate-float-delayed">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-50"
                  rx="30"
                  ry="50"
                  fill="#f472b6"
                  opacity="0.6"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="20" fill="#fef08a" />
            </g>
          </svg>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl relative z-10">
        {/* Carousel Container */}
        <div className="relative">
          {/* Slides Container */}
          <div className="overflow-hidden rounded-2xl shadow-2xl bg-white/95 backdrop-blur-sm">
            <div 
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {/* Slide 1: Wedding Details */}
              <div className="min-w-full p-8 md:p-12">
                <div className="text-center mb-8">
                  <div className="inline-block p-6 bg-gradient-to-br from-rose-100 to-pink-100 rounded-full mb-6">
                    <svg className="w-16 h-16 text-rose-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                  </div>
                  <h1 className="text-4xl md:text-6xl font-serif text-rose-800 mb-4">
                    {wedding.couple_name}
                  </h1>
                  <div className="w-32 h-1 bg-gradient-to-r from-rose-400 via-pink-400 to-rose-400 mx-auto mb-6 rounded-full"></div>
                  <p className="text-xl text-gray-700 italic mb-8">
                    Together with their families
                  </p>
                  <p className="text-2xl text-gray-800 mb-2">
                    Request the honor of your presence
                  </p>
                  <p className="text-lg text-gray-600 mb-8">
                    at the celebration of their marriage
                  </p>
                </div>

                {/* Event Details */}
                <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                  {/* Date Card */}
                  <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-6 rounded-xl border-2 border-rose-200">
                    <div className="flex items-center justify-center mb-4">
                      <div className="w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 text-center">Date & Time</h3>
                    <p className="text-center text-gray-700 font-medium">{format(new Date(wedding.wedding_date), 'EEEE')}</p>
                    <p className="text-center text-2xl font-bold text-rose-700">{format(new Date(wedding.wedding_date), 'MMMM d, yyyy')}</p>
                  </div>

                  {/* Venue Card */}
                  <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-6 rounded-xl border-2 border-rose-200">
                    <div className="flex items-center justify-center mb-4">
                      <div className="w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 text-center">Venue</h3>
                    <p className="text-center text-rose-700 font-bold text-lg mb-1">{wedding.venue_name}</p>
                    <p className="text-center text-gray-600 text-sm">{wedding.venue_address}</p>
                  </div>
                </div>

                {/* Invited Guests */}
                <div className="mt-8 p-6 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border border-rose-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Honored Guests</h3>
                  <div className="flex flex-wrap justify-center gap-3">
                    {guests.map((guest) => (
                      <span
                        key={guest.guest_id}
                        className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 shadow-sm border border-rose-100"
                      >
                        {guest.first_name} {guest.last_name}
                      </span>
                    ))}
                  </div>
                  <p className="text-center text-sm text-gray-600 mt-4">
                    Reserved seats: <span className="font-semibold text-rose-700">{family.seats_allocated || guests.length}</span>
                  </p>
                </div>
              </div>

              {/* Slide 2: Primary Sponsors */}
              <div className="min-w-full p-8 md:p-12">
                <div className="text-center mb-8">
                  <div className="inline-block p-6 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-full mb-6">
                    <svg className="w-16 h-16 text-amber-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                    </svg>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-serif text-amber-800 mb-4">
                    Principal Sponsors
                  </h2>
                  <div className="w-32 h-1 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 mx-auto mb-6 rounded-full"></div>
                  <p className="text-lg text-gray-600 italic">
                    Standing with us on our special day
                  </p>
                </div>

                <div className="max-w-2xl mx-auto">
                  <div className="grid gap-6">
                    {primarySponsors.map((sponsor, index) => (
                      <div 
                        key={index}
                        className="bg-gradient-to-r from-amber-50 to-yellow-50 p-6 rounded-xl border-2 border-amber-200 transform hover:scale-105 transition-transform duration-300"
                      >
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-xl">{index + 1}</span>
                          </div>
                          <div className="ml-4 text-left">
                            <h3 className="text-xl font-semibold text-gray-900">{sponsor.name}</h3>
                            <p className="text-amber-700 text-sm italic">{sponsor.role}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Slide 3: Secondary Sponsors */}
              <div className="min-w-full p-8 md:p-12">
                <div className="text-center mb-8">
                  <div className="inline-block p-6 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full mb-6">
                    <svg className="w-16 h-16 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                    </svg>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-serif text-purple-800 mb-4">
                    Entourage
                  </h2>
                  <div className="w-32 h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 mx-auto mb-6 rounded-full"></div>
                </div>

                <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-8">
                  {/* Best Man & Maid of Honor */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border-2 border-blue-200">
                    <h3 className="text-xl font-semibold text-blue-900 mb-4 text-center">Best Man</h3>
                    <p className="text-center text-gray-700 text-lg font-medium">{secondarySponsors.bestMan}</p>
                  </div>

                  <div className="bg-gradient-to-br from-pink-50 to-rose-50 p-6 rounded-xl border-2 border-pink-200">
                    <h3 className="text-xl font-semibold text-pink-900 mb-4 text-center">Maid of Honor</h3>
                    <p className="text-center text-gray-700 text-lg font-medium">{secondarySponsors.maidOfHonor}</p>
                  </div>

                  {/* Groomsmen */}
                  <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-6 rounded-xl border-2 border-cyan-200">
                    <h3 className="text-xl font-semibold text-cyan-900 mb-4 text-center">Groomsmen</h3>
                    <ul className="space-y-2">
                      {secondarySponsors.groomsmen.map((name, i) => (
                        <li key={i} className="text-center text-gray-700">{name}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Bridesmaids */}
                  <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-6 rounded-xl border-2 border-pink-200">
                    <h3 className="text-xl font-semibold text-pink-900 mb-4 text-center">Bridesmaids</h3>
                    <ul className="space-y-2">
                      {secondarySponsors.bridesmaids.map((name, i) => (
                        <li key={i} className="text-center text-gray-700">{name}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Ring Bearer & Flower Girl */}
                  <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-6 rounded-xl border-2 border-amber-200">
                    <h3 className="text-xl font-semibold text-amber-900 mb-4 text-center">Ring Bearer</h3>
                    <p className="text-center text-gray-700 text-lg font-medium">{secondarySponsors.ringBearer}</p>
                  </div>

                  <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-6 rounded-xl border-2 border-rose-200">
                    <h3 className="text-xl font-semibold text-rose-900 mb-4 text-center">Flower Girl</h3>
                    <p className="text-center text-gray-700 text-lg font-medium">{secondarySponsors.flowerGirl}</p>
                  </div>
                </div>
              </div>

              {/* Slide 4: RSVP */}
              <div className="min-w-full p-8 md:p-12">
                <div className="text-center mb-8">
                  <div className="inline-block p-6 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full mb-6">
                    <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-serif text-green-800 mb-4">
                    RSVP
                  </h2>
                  <div className="w-32 h-1 bg-gradient-to-r from-green-400 via-emerald-400 to-green-400 mx-auto mb-6 rounded-full"></div>
                  <p className="text-lg text-gray-600 mb-6">
                    Please let us know if you can join us
                  </p>
                </div>

                {hasResponded ? (
                  <div className="max-w-2xl mx-auto">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-xl border-2 border-green-200">
                      <div className="flex items-center justify-center mb-6">
                        <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
                          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="text-2xl font-semibold text-green-900 mb-4 text-center">
                        Thank You for Your Response!
                      </h3>
                      
                      <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
                        <div className="grid gap-4">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-700 font-medium">Number Attending:</span>
                            <span className="text-2xl font-bold text-green-700">{currentRsvp.attending_count}</span>
                          </div>
                          {currentRsvp.message && (
                            <div>
                              <span className="text-gray-700 font-medium">Message:</span>
                              <p className="text-gray-600 mt-1 italic">"{currentRsvp.message}"</p>
                            </div>
                          )}
                          {currentRsvp.dietary_requirements && (
                            <div>
                              <span className="text-gray-700 font-medium">Dietary Requirements:</span>
                              <p className="text-gray-600 mt-1">{currentRsvp.dietary_requirements}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="text-center text-sm text-green-700 mb-6">
                        Responded on {format(new Date(currentRsvp.responded_at), 'MMMM d, yyyy')}
                      </p>

                      <div className="text-center">
                        <Button
                          onClick={() => setShowRsvpForm(true)}
                          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
                        >
                          Update Your Response
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto">
                    <div className="bg-gradient-to-br from-rose-50 to-pink-50 p-8 rounded-xl border-2 border-rose-200 text-center">
                      <svg className="w-20 h-20 text-rose-400 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                        We Hope You Can Join Us!
                      </h3>
                      <p className="text-gray-700 mb-8 text-lg">
                        Your presence would mean the world to us.<br />
                        Please let us know if you'll be able to attend.
                      </p>
                      <Button
                        onClick={() => setShowRsvpForm(true)}
                        size="lg"
                        className="bg-rose-600 hover:bg-rose-700 text-white px-12 py-4 text-lg"
                      >
                        Submit Your RSVP
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8">
            <Button
              onClick={prevSlide}
              variant="outline"
              className="flex items-center space-x-2 bg-white/80 hover:bg-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Previous</span>
            </Button>

            {/* Slide Indicators */}
            <div className="flex space-x-3">
              {[0, 1, 2, 3].map((index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 ${
                    currentSlide === index
                      ? 'w-12 h-3 bg-rose-600 rounded-full'
                      : 'w-3 h-3 bg-rose-300 rounded-full hover:bg-rose-400'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            <Button
              onClick={nextSlide}
              variant="outline"
              className="flex items-center space-x-2 bg-white/80 hover:bg-white"
            >
              <span>Next</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>

        {/* RSVP Form Modal */}
        {showRsvpForm && (
          <RsvpForm
            invitation={invitation}
            onClose={() => setShowRsvpForm(false)}
            onSubmit={() => {
              setShowRsvpForm(false)
              loadInvitation()
            }}
          />
        )}
      </div>
    </div>
  )
}

                <div className="flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-primary-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <h3 className="font-semibold text-gray-900">Date & Time</h3>
                </div>
                <p className="text-gray-700">{formatDate(wedding.wedding_date)}</p>
                {wedding.ceremony_time && (
                  <p className="text-gray-600">{wedding.ceremony_time}</p>
                )}
              </div>

              {/* Venue */}
              <div>
                <div className="flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-primary-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h3 className="font-semibold text-gray-900">Venue</h3>
                </div>
                <p className="text-gray-700 font-medium">{wedding.venue_name}</p>
                <p className="text-gray-600">{wedding.venue_address}</p>
              </div>
            </div>

            {/* Guest Information */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Invited Guests
              </h3>
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {guests.map((guest) => (
                  <span
                    key={guest.guest_id}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                      guest.is_family_head
                        ? 'bg-primary-100 text-primary-800 border border-primary-200'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {guest.first_name} {guest.last_name}
                    {guest.is_family_head && (
                      <span className="ml-1 text-xs">(Primary Contact)</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="text-sm text-gray-600">
                Reserved seats: {family.seats_allocated || guests.length}
              </p>
            </div>
          </div>
        </Card>

        {/* RSVP Status */}
        {hasResponded ? (
          <Card className="mb-6">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900">RSVP Submitted</h3>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 mb-2">
                  <strong>Attending:</strong> {currentRsvp.attending_count} {currentRsvp.attending_count === 1 ? 'person' : 'people'}
                </p>
                {currentRsvp.message && (
                  <p className="text-green-700 mb-2">
                    <strong>Message:</strong> {currentRsvp.message}
                  </p>
                )}
                {currentRsvp.dietary_requirements && (
                  <p className="text-green-700 mb-2">
                    <strong>Dietary Requirements:</strong> {currentRsvp.dietary_requirements}
                  </p>
                )}
                <p className="text-sm text-green-600">
                  Responded on {new Date(currentRsvp.responded_at).toLocaleDateString()}
                </p>
              </div>
              
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={() => setShowRsvpForm(true)}
                >
                  Update Response
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="mb-6">
            <div className="p-6 text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Please Respond
              </h3>
              <p className="text-gray-600 mb-4">
                We're excited to celebrate with you! Please let us know if you'll be attending.
              </p>
              <Button
                onClick={() => setShowRsvpForm(true)}
                size="lg"
              >
                RSVP Now
              </Button>
            </div>
          </Card>
        )}

        {/* RSVP Form Modal */}
        {showRsvpForm && (
          <RsvpForm
            invitation={invitation}
            onClose={() => setShowRsvpForm(false)}
            onSubmit={() => {
              setShowRsvpForm(false)
              loadInvitation() // Reload to show updated response
            }}
          />
        )}

        {/* Additional Information */}
        {wedding.description && (
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Additional Information
              </h3>
              <div className="prose prose-sm text-gray-700">
                <p>{wedding.description}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}