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
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [audio] = useState(() => new Audio('/WhenGodMadeYou.mp3'))

  const totalSlides = 6
  const minSwipeDistance = 50 // Minimum distance for a swipe

  useEffect(() => {
    if (token) {
      loadInvitation()
    }
  }, [token])

  // Audio setup effect (runs only once)
  useEffect(() => {
    audio.loop = true
    audio.volume = volume

    // Cleanup on unmount
    return () => {
      audio.pause()
      audio.currentTime = 0
    }
  }, [audio])

  // Volume change effect (doesn't restart audio)
  useEffect(() => {
    audio.volume = volume
  }, [audio, volume])

  const toggleAudio = () => {
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play().catch(err => {
        console.error('Error playing audio:', err)
      })
      setIsPlaying(true)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    audio.volume = newVolume
  }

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
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  // Touch handlers for swipe gestures
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      nextSlide()
    } else if (isRightSwipe) {
      prevSlide()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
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
      </div>
    )
  }

  const { guests, currentRsvp } = invitation
  const hasResponded = !!currentRsvp

  // Static wedding details
  const staticWeddingDetails = {
    coupleName: 'Herald Jude & Amor',
    weddingDate: new Date('2025-12-20'),
    venueName: 'Citysate Asturias Hotel Palawan',
    venueAddress: 'South National Highway, Brgy. Tiniguiban, Puerto Princesa City'
  }

  // Sample sponsors data (in real app, this would come from the database)
  const primarySponsorsData = {
    gentlemen: [
      'Mr. John Anderson',
      'Mr. Robert Smith',
      'Mr. Michael Johnson',
      'Mr. David Wilson',
      'Mr. James Brown',
      'Mr. William Davis',
      'Mr. Richard Miller',
      'Mr. Joseph Garcia',
      'Mr. Thomas Martinez',
      'Mr. Christopher Rodriguez',
      'Mr. Daniel Hernandez',
      'Mr. Matthew Lopez',
    ],
    ladies: [
      'Mrs. Maria Anderson',
      'Mrs. Jennifer Smith',
      'Mrs. Patricia Johnson',
      'Mrs. Linda Wilson',
      'Mrs. Barbara Brown',
      'Mrs. Elizabeth Davis',
      'Mrs. Susan Miller',
      'Mrs. Jessica Garcia',
      'Mrs. Sarah Martinez',
      'Mrs. Karen Rodriguez',
      'Mrs. Nancy Hernandez',
      'Mrs. Betty Lopez',
      'Mrs. Helen Gonzalez',
      'Mrs. Sandra Wilson',
      'Mrs. Ashley Lee',
      'Mrs. Dorothy Clark',
      'Mrs. Margaret White',
    ],
  }

  const secondarySponsors = {
    bestMan: 'James Anderson',
    maidOfHonor: 'Sarah Thompson',
    groomsmen: ['Mark Davis', 'Paul Martinez', 'Chris Garcia', 'Anthony Moore', 'Kevin Turner'],
    bridesmaids: ['Emily Rodriguez', 'Lisa Martinez', 'Jessica Lee', 'Michelle Harris', 'Amanda Clark'],
    ringBearers: ['Tommy Wilson', 'Daniel Cooper', 'Matthew Brooks'],
    flowerGirls: ['Emma Brown', 'Sophia Taylor', 'Olivia Moore', 'Ava Jackson'],
  }

  return (
    <div className="h-screen overflow-hidden relative flex items-center justify-center bg-[#1a1f2e]">
      {/* Invitation Container - 50% width on desktop */}
      <div 
        className="h-full w-full lg:w-1/2 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/bg-2.jpg)' }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-white/20 z-0"></div>

        {/* Music Control with Volume Slider */}
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          {/* Volume Slider */}
          {showVolumeSlider && (
            <div className="flex items-center gap-2 bg-[#1a1f2e]/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
              </svg>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-24 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, white ${volume * 100}%, rgba(255,255,255,0.3) ${volume * 100}%)`
                }}
              />
            </div>
          )}
          
          {/* Play/Pause Button */}
          <button
            onClick={toggleAudio}
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
            className="bg-[#1a1f2e]/90 backdrop-blur-sm hover:bg-[#252b3b] text-white rounded-full p-3 shadow-lg transition-all duration-200 hover:scale-110 active:scale-95"
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
          >
            {isPlaying ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            )}
          </button>
        </div>
      
      {/* Decorative Watercolor Floral Border - Top */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10">
        {/* Hanging Eucalyptus and Florals - Top Border */}
        <div className="absolute top-0 left-0 right-0 h-32 sm:h-40 md:h-48">
          <svg className="w-full h-full" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMin slice">
            {/* Eucalyptus Leaves - Left Side */}
            <g opacity="0.8">
              <ellipse cx="50" cy="20" rx="15" ry="8" fill="#8b9a8f" transform="rotate(-20 50 20)" />
              <ellipse cx="40" cy="40" rx="12" ry="7" fill="#a5b5a8" transform="rotate(15 40 40)" />
              <ellipse cx="65" cy="35" rx="14" ry="8" fill="#9aaa9d" transform="rotate(-30 65 35)" />
              <ellipse cx="55" cy="60" rx="13" ry="7" fill="#b0bdb3" transform="rotate(20 55 60)" />
              <ellipse cx="80" cy="50" rx="15" ry="9" fill="#8b9a8f" transform="rotate(-15 80 50)" />
              <path d="M 50 15 Q 55 35 60 55 Q 65 75 70 95" stroke="#7a8a7d" strokeWidth="2" fill="none" opacity="0.8" />
            </g>
            
            {/* White Flowers - Left */}
            <g opacity="0.9">
              <circle cx="100" cy="45" r="8" fill="#f5f5f0" stroke="#d4d4c8" strokeWidth="1" />
              <circle cx="95" cy="50" r="6" fill="#ffffff" stroke="#e0e0d8" strokeWidth="0.5" />
              <circle cx="105" cy="40" r="7" fill="#fafaf5" stroke="#d8d8cc" strokeWidth="0.5" />
              <circle cx="100" cy="45" r="3" fill="#f4e4d7" />
            </g>

            {/* Eucalyptus - Center Top */}
            <g opacity="0.7">
              <ellipse cx="600" cy="15" rx="18" ry="10" fill="#9aaa9d" transform="rotate(10 600 15)" />
              <ellipse cx="590" cy="35" rx="15" ry="9" fill="#a5b5a8" transform="rotate(-20 590 35)" />
              <ellipse cx="610" cy="30" rx="16" ry="9" fill="#8b9a8f" transform="rotate(25 610 30)" />
              <ellipse cx="595" cy="55" rx="14" ry="8" fill="#b0bdb3" transform="rotate(-15 595 55)" />
              <path d="M 600 10 Q 595 30 592 50 Q 590 70 588 90" stroke="#7a8a7d" strokeWidth="2" fill="none" opacity="0.6" />
            </g>

            {/* Hanging Vines - Right Side */}
            <g opacity="0.4">
              <ellipse cx="1150" cy="25" rx="14" ry="8" fill="#9aaa9d" transform="rotate(20 1150 25)" />
              <ellipse cx="1160" cy="45" rx="12" ry="7" fill="#a5b5a8" transform="rotate(-15 1160 45)" />
              <ellipse cx="1135" cy="40" rx="15" ry="9" fill="#8b9a8f" transform="rotate(30 1135 40)" />
              <ellipse cx="1145" cy="65" rx="13" ry="7" fill="#b0bdb3" transform="rotate(-20 1145 65)" />
              <ellipse cx="1120" cy="55" rx="14" ry="8" fill="#9aaa9d" transform="rotate(15 1120 55)" />
              <path d="M 1150 20 Q 1145 40 1140 60 Q 1135 80 1130 100" stroke="#7a8a7d" strokeWidth="2" fill="none" opacity="0.6" />
            </g>

            {/* Cream Flowers - Right */}
            <g opacity="0.5">
              <circle cx="1100" cy="50" r="9" fill="#faf9f5" stroke="#dcdcd0" strokeWidth="1" />
              <circle cx="1095" cy="55" r="7" fill="#ffffff" stroke="#e8e8dc" strokeWidth="0.5" />
              <circle cx="1105" cy="45" r="8" fill="#f8f7f2" stroke="#d6d6ca" strokeWidth="0.5" />
              <circle cx="1100" cy="50" r="3" fill="#e8d8ca" />
            </g>

            {/* Delicate Sage Leaves - Scattered */}
            <g opacity="0.3">
              <ellipse cx="300" cy="30" rx="10" ry="5" fill="#a5b5a8" transform="rotate(-25 300 30)" />
              <ellipse cx="320" cy="50" rx="12" ry="6" fill="#9aaa9d" transform="rotate(20 320 50)" />
              <ellipse cx="900" cy="35" rx="11" ry="6" fill="#8b9a8f" transform="rotate(15 900 35)" />
              <ellipse cx="920" cy="55" rx="13" ry="6" fill="#a5b5a8" transform="rotate(-30 920 55)" />
            </g>
          </svg>
          
          {/* Simplified Mobile Floral - Visible only on small screens */}
          <svg className="w-full h-full sm:hidden" viewBox="0 0 600 150" preserveAspectRatio="xMidYMin slice">
            {/* Simplified Center Eucalyptus for Mobile */}
            <g opacity="0.3">
              <ellipse cx="300" cy="10" rx="12" ry="7" fill="#9aaa9d" transform="rotate(10 300 10)" />
              <ellipse cx="295" cy="25" rx="10" ry="6" fill="#a5b5a8" transform="rotate(-15 295 25)" />
              <ellipse cx="305" cy="22" rx="11" ry="6" fill="#8b9a8f" transform="rotate(20 305 22)" />
              <ellipse cx="298" cy="38" rx="9" ry="5" fill="#b0bdb3" transform="rotate(-10 298 38)" />
              <path d="M 300 8 Q 297 20 295 35 Q 293 50 291 65" stroke="#7a8a7d" strokeWidth="1.5" fill="none" opacity="0.5" />
            </g>
            
            {/* Small flowers */}
            <g opacity="0.4">
              <circle cx="280" cy="30" r="5" fill="#f5f5f0" stroke="#d4d4c8" strokeWidth="0.5" />
              <circle cx="280" cy="30" r="2" fill="#f4e4d7" />
              <circle cx="320" cy="35" r="5" fill="#fafaf5" stroke="#d8d8cc" strokeWidth="0.5" />
              <circle cx="320" cy="35" r="2" fill="#e8d8ca" />
            </g>
          </svg>
        </div>

        {/* Subtle Rose Border - Hidden on mobile */}
        <div className="absolute inset-0 border-4 sm:border-6 md:border-8 border-rose-200/20 rounded-none pointer-events-none"></div>
        
        {/* Decorative Corner Flowers with Animation */}
        {/* Top Left Flower */}
        <div className="absolute top-8 left-8 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 opacity-50 animate-float pointer-events-none">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 72, 144, 216, 288].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-35"
                  rx="20"
                  ry="35"
                  fill="#9aaa9d"
                  opacity="0.8"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="12" fill="#f4e4d7" />
            </g>
          </svg>
        </div>

        {/* Top Right Flower */}
        <div className="absolute top-12 right-12 w-36 h-36 sm:w-44 sm:h-44 opacity-45 animate-float-delayed pointer-events-none">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-30"
                  rx="18"
                  ry="30"
                  fill="#a5b5a8"
                  opacity="0.8"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="10" fill="#e8d8ca" />
            </g>
          </svg>
        </div>

        {/* Bottom Left Flower */}
        <div className="absolute bottom-16 left-16 w-40 h-40 sm:w-48 sm:h-48 opacity-45 animate-float pointer-events-none">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 72, 144, 216, 288].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-38"
                  rx="22"
                  ry="38"
                  fill="#8b9a8f"
                  opacity="0.7"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="14" fill="#f5f5f0" />
            </g>
          </svg>
        </div>

        {/* Bottom Right Flower */}
        <div className="absolute bottom-8 right-8 w-44 h-44 sm:w-52 sm:h-52 opacity-40 animate-float-delayed pointer-events-none">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <g transform="translate(100,100)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-40"
                  rx="24"
                  ry="40"
                  fill="#b0bdb3"
                  opacity="0.6"
                  transform={`rotate(${angle})`}
                />
              ))}
              <circle cx="0" cy="0" r="16" fill="#fafaf5" />
            </g>
          </svg>
        </div>
      </div>

        <div className="w-full h-full relative z-20 flex items-center justify-center">
          {/* Carousel Container */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Slides Container */}
            <div className="w-full h-full overflow-hidden bg-transparent">
            <div 
              className="h-full flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Slide 1: Wedding Details */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="text-center max-w-2xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8">
                  {/* Header Text */}
                  <p className="text-xs sm:text-sm tracking-widest text-stone-500 mb-2 sm:mb-3 font-light">
                    WITH JOY
                  </p>
                  <p className="text-sm sm:text-base text-stone-600 mb-2 sm:mb-3 font-light tracking-wide">
                    we invite you to attend
                  </p>
                  
                  {/* "the Wedding of" in script font */}
                  <p className="text-xl sm:text-2xl mb-2 sm:mb-3 text-stone-700" style={{ fontFamily: 'Brush Script MT, cursive' }}>
                    the Wedding of
                  </p>
                  
                  {/* Couple Names */}
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-stone-800 mb-4 sm:mb-6 tracking-wide leading-tight px-2">
                    {staticWeddingDetails.coupleName.split('&').map((name: string, i: number) => (
                      <div key={i}>
                        {name.trim()}
                        {i === 0 && <span className="text-xl sm:text-2xl mx-2 sm:mx-3">&</span>}
                      </div>
                    ))}
                  </h1>
                  
                  {/* Date and Time */}
                  <p className="text-sm sm:text-base text-stone-700 mb-2 italic tracking-wide px-2" style={{ fontFamily: 'Georgia, serif' }}>
                    {format(staticWeddingDetails.weddingDate, 'EEEE, MMMM do')} at 3pm
                  </p>
                  
                  {/* Venue */}
                  <div className="mt-3 sm:mt-4 mb-3 sm:mb-4 px-2">
                    <p className="text-sm sm:text-base text-stone-700 font-medium tracking-wide">
                      {staticWeddingDetails.venueName}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-600 mt-1">
                      {staticWeddingDetails.venueAddress}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-500 mt-2 italic" style={{ fontFamily: 'Georgia, serif' }}>
                      Ceremony & Reception at the same venue
                    </p>
                  </div>

                  {/* Decorative Divider */}
                  <div className="flex items-center justify-center my-3 sm:my-4">
                    <div className="h-px w-10 sm:w-12 bg-stone-300"></div>
                    <svg className="w-3 h-3 mx-2 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                      <circle cx="10" cy="10" r="2" />
                    </svg>
                    <div className="h-px w-10 sm:w-12 bg-stone-300"></div>
                  </div>

                  {/* Invited Guests */}
                  <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-stone-50/50 rounded-sm border border-stone-200/50">
                    <p className="text-xs sm:text-sm text-stone-600 mb-2 tracking-widest uppercase font-light">
                      Honored Guests
                    </p>
                    <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                      {guests.map((guest) => (
                        <span
                          key={guest.guest_id}
                          className="text-xs sm:text-sm text-stone-700 font-light"
                        >
                          {guest.first_name} {guest.last_name}
                          {guest.guest_id !== guests[guests.length - 1].guest_id && <span className="mx-1 sm:mx-2 text-stone-400">•</span>}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* RSVP Note */}
                  <p className="text-xs sm:text-sm text-stone-600 mt-3 sm:mt-4 italic" style={{ fontFamily: 'Georgia, serif' }}>
                    reception to follow
                  </p>
                </div>
              </div>

              {/* Slide 2: Primary Sponsors */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6">
                  {/* Main Title */}
                  <div className="text-center mb-3 sm:mb-4">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-serif text-stone-800 mb-2 sm:mb-3 tracking-wide">
                      Magbanua-Somcio Nuptial
                    </h2>
                    <div className="flex items-center justify-center mb-2 sm:mb-3">
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mx-2 sm:mx-3 md:mx-4 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                    </div>
                  </div>

                  {/* Officiant */}
                  <div className="text-center mb-2 sm:mb-3 pb-2 border-b border-stone-200/50">
                    <p className="text-xs tracking-widest text-stone-500 mb-1 uppercase font-light">
                      Officiant
                    </p>
                    <p className="text-sm sm:text-base text-stone-700 font-light tracking-wide">
                      Rev. Fidel Guinmapang
                    </p>
                  </div>

                  {/* Parents Section */}
                  <div className="space-y-2 mb-2 sm:mb-3 pb-2 border-b border-stone-200/50">
                    {/* Parents of the Groom */}
                    <div className="text-center">
                      <p className="text-xs tracking-widest text-stone-500 mb-1 uppercase font-light">
                        Parents of the Groom
                      </p>
                      <p className="text-xs sm:text-sm text-stone-700 font-light">Mr. & Mrs. Groom's Parents</p>
                    </div>
                    
                    {/* Mother & Brother of the Bride */}
                    <div className="text-center">
                      <p className="text-xs tracking-widest text-stone-500 mb-1 uppercase font-light">
                        Mother & Brother of the Bride
                      </p>
                      <p className="text-xs sm:text-sm text-stone-700 font-light">Mrs. Bride's Mother</p>
                      <p className="text-xs sm:text-sm text-stone-700 font-light">Mr. Bride's Brother</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 3: Principal Sponsors */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6">
                  {/* Title */}
                  <div className="text-center mb-3 sm:mb-4">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-serif text-stone-800 mb-2 sm:mb-3 tracking-wide">
                      Principal Sponsors
                    </h2>
                    <div className="flex items-center justify-center mb-2 sm:mb-3">
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mx-2 sm:mx-3 md:mx-4 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                    </div>
                  </div>

                  {/* Two Column Layout: Men on Left, Women on Right */}
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 max-w-4xl mx-auto">
                    {/* Male Sponsors Column */}
                    <div className="text-center">
                      <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">
                        Gentlemen
                      </p>
                      <div className="space-y-0.5 pr-1 sm:pr-2">
                        {primarySponsorsData.gentlemen.map((name, index) => (
                          <p key={index} className="text-xs sm:text-sm md:text-base text-stone-700 font-light tracking-wide leading-tight">
                            {name}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Female Sponsors Column */}
                    <div className="text-center">
                      <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">
                        Ladies
                      </p>
                      <div className="space-y-0.5 pl-1 sm:pl-2">
                        {primarySponsorsData.ladies.map((name, index) => (
                          <p key={index} className="text-xs sm:text-sm md:text-base text-stone-700 font-light tracking-wide leading-tight">
                            {name}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 4: Wedding Entourage */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
                  {/* Title */}
                  <div className="text-center mb-4 sm:mb-6 md:mb-8">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif text-stone-800 mb-3 sm:mb-4 tracking-wide">
                      Wedding Entourage
                    </h2>
                    <div className="flex items-center justify-center mb-4 sm:mb-6">
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mx-2 sm:mx-3 md:mx-4 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                        <circle cx="10" cy="10" r="2" />
                      </svg>
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                    </div>
                  </div>

                  <div className="space-y-4 sm:space-y-6">
                    {/* Best Man & Maid of Honor */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                      <div className="text-center p-2 sm:p-3 border-r border-stone-200/50">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Best Man</p>
                        <p className="text-sm sm:text-base text-stone-700 font-light">{secondarySponsors.bestMan}</p>
                      </div>
                      <div className="text-center p-2 sm:p-3">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Maid of Honor</p>
                        <p className="text-sm sm:text-base text-stone-700 font-light">{secondarySponsors.maidOfHonor}</p>
                      </div>
                    </div>

                    {/* Groomsmen & Bridesmaids */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 pt-3 sm:pt-4 border-t border-stone-200/50">
                      <div className="text-center p-2 sm:p-3 border-r border-stone-200/50">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 sm:mb-3 uppercase font-light">Groomsmen</p>
                        <div className="space-y-1 sm:space-y-1.5">
                          {secondarySponsors.groomsmen.map((name, i) => (
                            <p key={i} className="text-xs sm:text-sm text-stone-700 font-light">{name}</p>
                          ))}
                        </div>
                      </div>
                      <div className="text-center p-2 sm:p-3">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 sm:mb-3 uppercase font-light">Bridesmaids</p>
                        <div className="space-y-1 sm:space-y-1.5">
                          {secondarySponsors.bridesmaids.map((name, i) => (
                            <p key={i} className="text-xs sm:text-sm text-stone-700 font-light">{name}</p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Ring Bearers & Flower Girls */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 pt-3 sm:pt-4 border-t border-stone-200/50">
                      <div className="text-center p-2 sm:p-3 border-r border-stone-200/50">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Ring Bearers</p>
                        <div className="space-y-1 sm:space-y-1.5">
                          {secondarySponsors.ringBearers.map((name, i) => (
                            <p key={i} className="text-xs sm:text-sm text-stone-700 font-light">{name}</p>
                          ))}
                        </div>
                      </div>
                      <div className="text-center p-2 sm:p-3">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Flower Girls</p>
                        <div className="space-y-1 sm:space-y-1.5">
                          {secondarySponsors.flowerGirls.map((name, i) => (
                            <p key={i} className="text-xs sm:text-sm text-stone-700 font-light">{name}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 5: Secondary Sponsors & Color Motif */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
                  {/* Title */}
                  <div className="text-center mb-6 sm:mb-8">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif text-stone-800 mb-3 sm:mb-4 tracking-wide">
                      Secondary Sponsors
                    </h2>
                    <div className="flex items-center justify-center mb-4 sm:mb-6">
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mx-2 sm:mx-3 md:mx-4 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                        <circle cx="10" cy="10" r="2" />
                      </svg>
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                    </div>
                  </div>

                  <div className="space-y-6 sm:space-y-8 max-w-2xl mx-auto">
                    {/* Secondary Sponsors List */}
                    <div className="space-y-4 sm:space-y-5">
                      {/* Candle */}
                      <div className="text-center border-b border-stone-200/50 pb-3 sm:pb-4">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Candle</p>
                        <p className="text-xs sm:text-sm text-stone-700 font-light">Steven Phillips & Carol Phillips</p>
                      </div>
                      
                      {/* Veil */}
                      <div className="text-center border-b border-stone-200/50 pb-3 sm:pb-4">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Veil</p>
                        <p className="text-xs sm:text-sm text-stone-700 font-light">Kenneth Adams & Margaret Adams</p>
                      </div>
                      
                      {/* Cord */}
                      <div className="text-center pb-3 sm:pb-4">
                        <p className="text-xs tracking-widest text-stone-500 mb-2 uppercase font-light">Cord</p>
                        <p className="text-xs sm:text-sm text-stone-700 font-light">Raymond Scott & Diana Scott</p>
                      </div>
                    </div>

                    {/* Color Motif Section */}
                    <div className="pt-6 sm:pt-8 mt-6 sm:mt-8 border-t border-stone-200/50">
                      <div className="text-center mb-4 sm:mb-6">
                        <h3 className="text-xl sm:text-2xl font-serif text-stone-800 mb-2 tracking-wide">
                          Color Motif
                        </h3>
                        <p className="text-xs sm:text-sm text-stone-600 font-light">
                          Please coordinate your attire with our wedding colors
                        </p>
                      </div>

                      {/* Color Palette */}
                      <div className="flex justify-center items-center gap-0">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full border-2 border-white" style={{ backgroundColor: '#F2C9AE' }}></div>
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full -ml-3 sm:-ml-4 border-2 border-white" style={{ backgroundColor: '#E4AF99' }}></div>
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full -ml-3 sm:-ml-4 border-2 border-white" style={{ backgroundColor: '#DD9969' }}></div>
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full -ml-3 sm:-ml-4 border-2 border-white" style={{ backgroundColor: '#D67C54' }}></div>
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full -ml-3 sm:-ml-4 border-2 border-white" style={{ backgroundColor: '#BF5E3B' }}></div>
                        <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full -ml-3 sm:-ml-4 border-2 border-white" style={{ backgroundColor: '#9E5F35' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 6: RSVP */}
              <div className="min-w-full h-full flex items-center justify-center overflow-y-auto hide-scrollbar">
                <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
                  <div className="text-center mb-6 sm:mb-8 md:mb-10">
                    <p className="text-xs sm:text-sm tracking-widest text-stone-500 mb-4 sm:mb-6 font-light uppercase">
                      RSVP
                    </p>
                    <div className="flex items-center justify-center mb-6 sm:mb-8">
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mx-2 sm:mx-3 md:mx-4 text-stone-400" fill="currentColor" viewBox="0 0 20 20">
                        <circle cx="10" cy="10" r="2" />
                      </svg>
                      <div className="h-px w-12 sm:w-16 md:w-20 bg-stone-300"></div>
                    </div>
                    <p className="text-sm sm:text-base text-stone-600 font-light tracking-wide px-2">
                      Please let us know if you can join us
                    </p>
                  </div>

                  {hasResponded ? (
                    <div className="max-w-lg mx-auto">
                      <div className="bg-stone-50/50 p-6 sm:p-8 rounded-sm border border-stone-200/50 text-center">
                        <svg className="w-10 h-10 sm:w-12 sm:h-12 text-stone-400 mx-auto mb-4 sm:mb-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <h3 className="text-lg sm:text-xl font-serif text-stone-800 mb-4 sm:mb-6">
                          Thank You for Your Response
                        </h3>
                        
                        <div className="bg-white p-4 sm:p-6 rounded-sm border border-stone-200/30 mb-4 sm:mb-6">
                          <div className="space-y-2 sm:space-y-3 text-left">
                            <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                              <span className="text-xs sm:text-sm text-stone-600 font-light">Number Attending:</span>
                              <span className="text-base sm:text-lg font-serif text-stone-800">{currentRsvp.attending_count}</span>
                            </div>
                            {currentRsvp.message && (
                              <div className="pt-2">
                                <span className="text-xs sm:text-sm text-stone-600 font-light block mb-1">Message:</span>
                                <p className="text-xs sm:text-sm text-stone-700 italic break-words">"{currentRsvp.message}"</p>
                              </div>
                            )}
                            {currentRsvp.dietary_requirements && (
                              <div className="pt-2">
                                <span className="text-xs sm:text-sm text-stone-600 font-light block mb-1">Dietary Requirements:</span>
                                <p className="text-xs sm:text-sm text-stone-700 break-words">{currentRsvp.dietary_requirements}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-stone-500 mb-4 sm:mb-6 tracking-wide">
                          Responded on {format(new Date(currentRsvp.responded_at), 'MMMM d, yyyy')}
                        </p>

                        <Button
                          onClick={() => setShowRsvpForm(true)}
                          variant="outline"
                          className="border-stone-300 text-stone-700 hover:bg-stone-50 text-sm sm:text-base w-full sm:w-auto"
                        >
                          Update Your Response
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-lg mx-auto">
                      <div className="bg-stone-50/50 p-6 sm:p-8 md:p-10 rounded-sm border border-stone-200/50 text-center">
                        <p className="text-sm sm:text-base text-stone-700 mb-6 sm:mb-8 font-light leading-relaxed px-2">
                          Your presence would mean the world to us.
                          <br />
                          Please let us know if you'll be able to attend.
                        </p>
                        <Button
                          onClick={() => setShowRsvpForm(true)}
                          className="bg-stone-700 hover:bg-stone-800 text-white px-8 sm:px-10 py-2.5 sm:py-3 border-0 text-sm sm:text-base w-full sm:w-auto"
                        >
                          Submit Your RSVP
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Slide Indicators - Bottom Center */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center space-x-2">
            {/* Previous Button - Bottom Left */}
            <button
              onClick={prevSlide}
              className="absolute -left-16 sm:-left-20 bg-transparent hover:bg-white/10 border border-stone-300/40 text-stone-600 rounded-full p-2 sm:p-2.5 shadow-sm transition-all duration-200 hover:scale-110 active:scale-95 hover:border-stone-400/60"
              aria-label="Previous slide"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Slide Indicators */}
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`transition-all duration-300 ${
                  currentSlide === index
                    ? 'w-8 sm:w-10 h-2 bg-stone-600 rounded-full'
                    : 'w-2 h-2 bg-stone-300 rounded-full hover:bg-stone-400'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}

            {/* Next Button - Bottom Right */}
            <button
              onClick={nextSlide}
              className="absolute -right-16 sm:-right-20 bg-transparent hover:bg-white/10 border border-stone-300/40 text-stone-600 rounded-full p-2 sm:p-2.5 shadow-sm transition-all duration-200 hover:scale-110 active:scale-95 hover:border-stone-400/60"
              aria-label="Next slide"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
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
    </div>
  )
}
