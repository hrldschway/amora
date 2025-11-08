import { useEffect, useState, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RsvpForm } from '@/components/invitation/RsvpForm'
import { invitationService } from '@/services/invitationService'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export function WeddingWebsitePage() {
  const [searchParams] = useSearchParams()
  const familyToken = searchParams.get('family')
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  
  const [displayedText, setDisplayedText] = useState('')
  const fullText = 'Jude|&|Amor' // Using | as line separator
  const [isTypingComplete, setIsTypingComplete] = useState(false)
  
  // Music modal states
  const [showMusicModal, setShowMusicModal] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const [hasStarted, setHasStarted] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  
  const [showRsvpModal, setShowRsvpModal] = useState(false)
  const [invitationData, setInvitationData] = useState<any>(null)
  const [loadingInvitation, setLoadingInvitation] = useState(false)
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false)
  const [backgroundImage, setBackgroundImage] = useState('')
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  // Handle music modal actions
  const handlePlayMusic = () => {
    setShowMusicModal(false)
    setIsPlaying(true)
    setHasStarted(true)
    if (audioRef.current) {
      audioRef.current.play()
    }
    // Scroll to top after closing modal
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleContinueSilently = () => {
    setShowMusicModal(false)
    setIsPlaying(false)
    setHasStarted(true)
    // Scroll to top after closing modal
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  // Initialize audio volume and scroll to top on mount
  useEffect(() => {
    // Scroll to top immediately when page loads
    window.scrollTo({ top: 0, behavior: 'instant' })
    
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [])

  // Background image based on viewport width
  useEffect(() => {
    const updateBackgroundImage = () => {
      if (window.innerWidth > 1024) {
        setBackgroundImage('/src/assets/images/web-bg-1.jpg')
      } else {
        setBackgroundImage('/src/assets/images/mobile-web-bg-1.jpg')
      }
    }

    // Set initial background
    updateBackgroundImage()

    // Listen for window resize
    window.addEventListener('resize', updateBackgroundImage)
    
    return () => window.removeEventListener('resize', updateBackgroundImage)
  }, [])

  // Typewriter effect - only start when hasStarted is true
  useEffect(() => {
    if (!hasStarted) return // Don't start typing until music choice is made
    
    let currentIndex = 0
    const typingSpeed = 400 // milliseconds per character (slower for smoother effect)
    
    const typingInterval = setInterval(() => {
      if (currentIndex <= fullText.length) {
        setDisplayedText(fullText.slice(0, currentIndex))
        currentIndex++
      } else {
        setIsTypingComplete(true)
        clearInterval(typingInterval)
      }
    }, typingSpeed)

    return () => clearInterval(typingInterval)
  }, [hasStarted])

  // Load invitation data if family token is present
  useEffect(() => {
    const loadInvitation = async () => {
      if (!familyToken) return
      
      setLoadingInvitation(true)
      try {
        const data = await invitationService.getInvitationByToken(familyToken)
        setInvitationData(data)
        // Check if there's already an RSVP response
        if (data?.currentRsvp) {
          setRsvpSubmitted(true)
        }
      } catch (error) {
        console.error('Failed to load invitation:', error)
      } finally {
        setLoadingInvitation(false)
      }
    }
    
    loadInvitation()
  }, [familyToken])

  // Countdown timer
  useEffect(() => {
    const targetDate = new Date('2025-12-20T15:00:00') // December 20, 2025 at 3:00 PM
    
    const interval = setInterval(() => {
      const now = new Date().getTime()
      const distance = targetDate.getTime() - now

      if (distance < 0) {
        clearInterval(interval)
        return
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])
  
  const handleRsvpClick = () => {
    if (!familyToken) {
      alert('This invitation link is not valid. Please use the link provided in your invitation email.')
      return
    }
    
    if (!invitationData) {
      alert('Loading invitation data. Please try again in a moment.')
      return
    }
    
    setShowRsvpModal(true)
  }
  
  const handleRsvpSubmit = () => {
    setShowRsvpModal(false)
    setRsvpSubmitted(true)
  }

  const venue = {
    title: 'Venue',
    subtitle: 'Where we\'ll say "I do"',
    name: 'Citystate Asturias Hotel Palawan',
    address: 'South National Highway, Tiniguiban, Puerto Princesa City',
    image: '/src/assets/images/venue.jpg'
  }

  const storyMilestones = [
    {
      number: 1,
      title: 'How We Met',
      description: 'We met through Facebook Dating, not knowing that a simple match would lead to something truly meaningful. What began as a warm and easy connection soon grew into a special bond, strengthened by faith and shared values.',
      image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=80',
    },
    {
      number: 2,
      title: 'Dreams Together',
      description: 'We found love in the simple moments—shared dreams and quiet support. Our hearts kept moving in the same direction, always dreaming together.',
      image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&q=80',
    },
    {
      number: 3,
      title: 'The Promise',
      description: 'Though challenges came our way, our love remained steadfast. With God at the center, we chose to wait for the right time.',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
    },
    {
      number: 4,
      title: 'Our Future',
      description: 'Today we celebrate a promise made possible by grace. With faith as our foundation, we step into the future together.',
      image: 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=800&q=80',
    },
  ]

  const timeline = [
    {
      time: '2:30 PM',
      title: 'Guest Arrival',
      description: 'Welcome to our celebration! Please arrive early to settle in, register, and find your seat before the ceremony begins.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      time: '3:00 PM',
      title: 'The Ceremony',
      description: 'Witness our vows and the beginning of our journey together as we exchange rings and promises.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
    {
      time: '4:30 PM',
      title: 'Refreshments & Photos',
      description: 'Enjoy light refreshments and capture beautiful moments with us and our loved ones at the photobooth.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      time: '5:30 PM',
      title: 'Program & Reception',
      description: 'Join us for an evening program filled with heartfelt speeches, special performances, and warm reception activities.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z" />
        </svg>
      ),
    },
    {
      time: '6:00 PM',
      title: 'Dinner',
      description: 'Savor a delicious meal specially prepared for our celebration. Enjoy great food and company at your tables.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
    },
    {
      time: '7:00 PM',
      title: 'Party Time',
      description: "Let's celebrate with music, dancing, and unforgettable moments! Join us on the dance floor for a night of joy and celebration.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
      ),
    },
  ]

  // Import all images from masonry folder
  const masonryImagePaths = [
    '/src/assets/massonry/DJI_0032.jpg',
    '/src/assets/massonry/DJI_0045.jpg',
    '/src/assets/massonry/DJI_0077.jpg',
    '/src/assets/massonry/DJI_0083.jpg',
    '/src/assets/massonry/MRK00156.jpg',
    '/src/assets/massonry/MRK00157.jpg',
    '/src/assets/massonry/MRK00175.jpg',
    '/src/assets/massonry/MRK00076.jpg',
    '/src/assets/massonry/MRK08961.jpg',
    '/src/assets/massonry/MRK09205.jpg',
    '/src/assets/massonry/MRK09214.jpg',
    '/src/assets/massonry/MRK09218.jpg',
    '/src/assets/massonry/MRK09234.jpg',
    '/src/assets/massonry/MRK09411.jpg',
    '/src/assets/massonry/MRK09612.jpg',
    '/src/assets/massonry/MRK09785.jpg',
    '/src/assets/massonry/MRK09790.jpg',
    '/src/assets/massonry/MRK09792.jpg',
    '/src/assets/massonry/MRK09833.jpg',
    '/src/assets/massonry/MRK09909.jpg',
    '/src/assets/massonry/MRK09930.jpg',
    '/src/assets/massonry/MRK09952.jpg',
    '/src/assets/massonry/MRK09963.jpg',
    '/src/assets/massonry/MRK09998.jpg',
  ]

  // Shuffle function to randomize image order
  const shuffleArray = (array: string[]) => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  // Memoize shuffled images so they don't re-shuffle on every render
  const galleryImages = useMemo(() => shuffleArray(masonryImagePaths), [])

  return (
    <div className="min-h-screen bg-[#1a1f2e] overflow-x-hidden w-full">
        {/* Hidden Audio Element */}
        <audio ref={audioRef} loop>
          <source src="/WhenGodMadeYou.mp3" type="audio/mpeg" />
        </audio>

        {/* Music Modal */}
        {showMusicModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#252b3b] rounded-2xl p-8 md:p-12 max-w-md w-full border border-gray-700/50 shadow-2xl text-center animate-fadeInUp">
              {/* Music Icon */}
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto bg-[#e05d38]/10 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-[#e05d38]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
              </div>

              {/* Title & Description */}
              <h2 className="text-3xl font-serif text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
                Play music?
              </h2>
              <p className="text-gray-400 mb-8">
                Enhance your experience with background music
              </p>

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handlePlayMusic}
                  className="w-full px-6 py-4 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium text-lg shadow-xl hover:shadow-2xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Play Music
                </button>
                <button
                  onClick={handleContinueSilently}
                  className="w-full px-6 py-4 bg-transparent hover:bg-white/5 text-gray-400 hover:text-white rounded-lg transition-colors font-medium border border-gray-700/50 hover:border-gray-600 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" clipRule="evenodd" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                  Continue Silently
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Music Control - Only show after choice is made */}
        {hasStarted && (
          <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40">
            <div className="bg-[#252b3b]/80 rounded-full p-2 md:p-3 border border-gray-700/50 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center gap-1.5 md:gap-2">
                {/* Play/Pause Button */}
                <button
                  onClick={togglePlayPause}
                  className="w-8 h-8 md:w-10 md:h-10 bg-[#e05d38] hover:bg-[#c94d2a] rounded-full flex items-center justify-center transition-colors"
                  title={isPlaying ? 'Pause music' : 'Play music'}
                >
                  {isPlaying ? (
                    <svg className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5 md:w-4 md:h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>

                {/* Volume Control */}
                <div className="flex items-center gap-1 md:gap-1.5 pr-1 md:pr-2">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                  </svg>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-12 md:w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, #e05d38 0%, #e05d38 ${volume * 100}%, #374151 ${volume * 100}%, #374151 100%)`
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes blink {
            0%, 49% { opacity: 1; }
            50%, 100% { opacity: 0; }
          }
          .animate-blink {
            animation: blink 1s infinite;
          }
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fadeInUp {
            animation: fadeInUp 0.8s ease-out forwards;
          }
          html, body {
            overflow-x: hidden;
            max-width: 100vw;
            position: relative;
          }
          * {
            box-sizing: border-box;
          }
          section {
            max-width: 100vw;
            overflow-x: hidden;
          }
          /* Custom range slider styling */
          input[type="range"]::-webkit-slider-thumb {
            appearance: none;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #e05d38;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          input[type="range"]::-moz-range-thumb {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #e05d38;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          @media (min-width: 768px) {
            input[type="range"]::-webkit-slider-thumb {
              width: 14px;
              height: 14px;
            }
            input[type="range"]::-moz-range-thumb {
              width: 14px;
              height: 14px;
            }
          }
        `}</style>
        
        {/* Hero Section */}
        <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#252b3b] to-[#1a1f2e] overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            {backgroundImage && (
              <img 
                src={backgroundImage}
                alt="Wedding couple"
                className="w-full h-full object-cover opacity-20"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1a1f2e]/50 to-[#1a1f2e]" />
          </div>
          
          <div className="relative z-10 text-center px-4 md:px-6 max-w-4xl mx-auto w-full">
            <div className="mb-8 w-full">
              <h1 className="text-5xl md:text-6xl lg:text-8xl font-serif text-white mb-6 flex flex-col items-center justify-center leading-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
                {displayedText.split('|').map((line, index) => (
                  <span key={index} className="flex items-center justify-center break-words">
                    {line}
                    {index === displayedText.split('|').length - 1 && (
                      <span className={`inline-block w-1 h-16 md:h-20 lg:h-28 bg-[#e05d38] ml-2 ${isTypingComplete ? 'animate-blink' : ''}`}></span>
                    )}
                  </span>
                ))}
              </h1>
              
              <div 
                className={`flex items-center justify-center gap-4 text-2xl text-[#e05d38] mb-8 ${
                  isTypingComplete ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ animationDelay: '0.2s', opacity: isTypingComplete ? undefined : 0 }}
              >
                <div className="w-16 h-px bg-[#e05d38]" />
                <span className="font-light">|</span>
                <div className="w-16 h-px bg-[#e05d38]" />
              </div>
              
              {/* Wedding Details Card */}
              <div 
                className={`relative bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-lg p-3 md:p-4 max-w-xs md:max-w-sm mx-auto shadow-2xl ${
                  isTypingComplete ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ animationDelay: '0.4s', opacity: isTypingComplete ? undefined : 0 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#e05d38]/5 to-transparent rounded-lg"></div>
                <div className="relative space-y-1.5 md:space-y-2 text-center">
                  <div className="text-sm md:text-lg text-white font-light tracking-wide">
                    12.20.2025 | Saturday | 3:00 PM
                  </div>
                  <div className="pt-1.5 md:pt-2 border-t border-white/10 mt-1.5 md:mt-2">
                    <div className="text-xs md:text-base text-white font-medium">
                      Citystate Asturias Hotel Palawan
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Scroll Indicator */}
            <div 
              className={`mt-16 ${
                isTypingComplete ? 'animate-bounce opacity-100' : 'opacity-0'
              }`}
              style={{ animationDelay: '0.6s', opacity: isTypingComplete ? undefined : 0 }}
            >
              <svg className="w-6 h-6 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>

        {/* Invitation Card Section */}
        <section className="py-20 px-4 md:px-6 bg-[#1a1f2e] overflow-hidden">
          <div className="max-w-7xl mx-auto w-full">
            {/* Header Card */}
            <div className="relative bg-[#f5f1ed] rounded-sm p-8 md:p-12 shadow-2xl border-4 border-[#2a2a2a] max-w-2xl mx-auto mb-12">
              {/* Corner Decorations */}
              <div className="absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-[#d4c5b9]"></div>
              <div className="absolute top-6 right-6 w-12 h-12 border-t-2 border-r-2 border-[#d4c5b9]"></div>
              <div className="absolute bottom-6 left-6 w-12 h-12 border-b-2 border-l-2 border-[#d4c5b9]"></div>
              <div className="absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-[#d4c5b9]"></div>

              {/* Center Divider */}
              <div className="flex items-center justify-center mb-8">
                <div className="h-px bg-[#d4c5b9] w-24"></div>
                <div className="mx-4 text-[#8b7355]">+</div>
                <div className="h-px bg-[#d4c5b9] w-24"></div>
              </div>

              {/* Title */}
              <h2 className="text-4xl md:text-5xl font-serif text-[#2a2a2a] text-center mb-6" style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic' }}>
                You're Invited
              </h2>

              {/* Description */}
              <p className="text-center text-[#6b5d52] text-base md:text-lg italic mb-6 leading-relaxed" style={{ fontFamily: 'Georgia, serif' }}>
                Come witness the moment we tie the knot and start our<br className="hidden md:block" /> greatest adventure together
              </p>

              {/* Additional Text */}
              <div className="text-center text-[#8b7355] text-sm md:text-base space-y-2 mb-8">
                <p>with love, laughter,</p>
                <p>and a lifetime of memories</p>
              </div>

              {/* Bottom Divider */}
              <div className="flex items-center justify-center">
                <div className="h-px bg-[#d4c5b9] w-32"></div>
              </div>

              {/* Decorative Circle with Initials */}
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                <div className="w-12 h-12 bg-[#2a2a2a] rounded-full flex items-center justify-center border-4 border-[#f5f1ed] shadow-lg">
                  <span className="text-white font-serif text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>J&A</span>
                </div>
              </div>
            </div>

            {/* Invitation Cards Gallery */}
            <div className="w-full max-w-6xl mx-auto">
              <div className="flex flex-col gap-4 md:gap-6">
                {/* First Row - 3 cards */}
                <div className="flex flex-row justify-center gap-4 md:gap-6">
                  {[1, 2, 3].map((num) => (
                    <div 
                      key={num}
                      className="w-full max-w-sm md:w-[calc(33.333%-1rem)] rounded-lg overflow-hidden shadow-2xl hover:scale-105 transition-transform duration-300"
                    >
                      <img 
                        src={`/src/assets/images/invitation-card/${num}.png`}
                        alt={`Invitation card ${num}`}
                        className="w-full h-auto object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
                
                {/* Second Row - 2 cards centered with same gap */}
                <div className="flex flex-row justify-center gap-4 md:gap-6">
                  {[4, 5].map((num) => (
                    <div 
                      key={num}
                      className="w-full max-w-sm md:w-[calc(33.333%-1rem)] rounded-lg overflow-hidden shadow-2xl hover:scale-105 transition-transform duration-300"
                    >
                      <img 
                        src={`/src/assets/images/invitation-card/${num}.png`}
                        alt={`Invitation card ${num}`}
                        className="w-full h-auto object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Countdown Section */}
        <section className="py-20 px-4 md:px-6 bg-[#252b3b]/30 overflow-hidden">
          <div className="max-w-4xl mx-auto text-center w-full">
            <h2 className="text-2xl md:text-3xl text-gray-300 mb-12 font-light">
              Forever starts soon
            </h2>

            {/* Countdown Timer */}
            <div className="grid grid-cols-4 gap-2 md:gap-4 max-w-2xl mx-auto w-full px-2">
              {Object.entries(timeLeft).map(([unit, value]) => (
                <div key={unit} className="bg-[#252b3b]/80 backdrop-blur-sm rounded-lg p-2 md:p-6 border border-gray-700/50 min-w-0">
                  <div className="text-xl md:text-4xl font-bold text-[#e05d38] mb-1 md:mb-2">
                    {value.toString().padStart(2, '0')}
                  </div>
                  <div className="text-[10px] md:text-sm text-gray-400 uppercase tracking-wide">
                    {unit}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Polaroid Photo Section */}
        <section className="py-20 px-4 md:px-6 bg-[#1a1f2e] overflow-hidden w-full">
          <div className="max-w-6xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:flex-wrap justify-center items-center gap-6 md:gap-12 w-full">
              {/* First Polaroid - Rotated Left */}
              <div 
                className="md:-rotate-6 md:hover:rotate-0 transition-transform duration-300 flex-shrink-0"
                style={{ 
                  filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))',
                  width: 'min(260px, calc(100vw - 2rem))',
                  maxWidth: '280px'
                }}
              >
                <div className="bg-white p-3 md:p-4 pb-10 md:pb-12 rounded-sm">
                  <div className="relative" style={{ 
                    background: '#f0f0f0'
                  }}>
                    <img 
                      src="/src/assets/massonry/MRK09234.jpg"
                      alt="Soulmates"
                      className="w-full h-56 md:h-64 object-cover"
                      loading="lazy"
                    />
                    {/* Tape effect */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-yellow-100/60 backdrop-blur-sm border-l border-r border-yellow-200/40 -rotate-2" 
                      style={{ 
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)'
                      }}
                    />
                  </div>
                  <div className="mt-3 md:mt-4 text-center">
                    <p className="text-gray-700 font-handwriting text-lg md:text-xl" style={{ fontFamily: 'Kalam, cursive' }}>
                      Soulmates
                    </p>
                  </div>
                </div>
              </div>

              {/* Second Polaroid - Straight */}
              <div 
                className="hover:scale-105 transition-transform duration-300 flex-shrink-0 md:-mt-8"
                style={{ 
                  filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))',
                  width: 'min(260px, calc(100vw - 2rem))',
                  maxWidth: '280px'
                }}
              >
                <div className="bg-white p-3 md:p-4 pb-10 md:pb-12 rounded-sm">
                  <div className="relative" style={{ 
                    background: '#f0f0f0'
                  }}>
                    <img 
                      src="/src/assets/massonry/MRK09218.jpg"
                      alt="Forever"
                      className="w-full h-56 md:h-64 object-cover"
                      loading="lazy"
                    />
                    {/* Tape effect */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-yellow-100/60 backdrop-blur-sm border-l border-r border-yellow-200/40" 
                      style={{ 
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)'
                      }}
                    />
                  </div>
                  <div className="mt-3 md:mt-4 text-center">
                    <p className="text-gray-700 font-handwriting text-lg md:text-xl" style={{ fontFamily: 'Kalam, cursive' }}>
                      Forever
                    </p>
                  </div>
                </div>
              </div>

              {/* Third Polaroid - Rotated Right */}
              <div 
                className="md:rotate-6 md:hover:rotate-0 transition-transform duration-300 flex-shrink-0"
                style={{ 
                  filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.5))',
                  width: 'min(260px, calc(100vw - 2rem))',
                  maxWidth: '280px'
                }}
              >
                <div className="bg-white p-3 md:p-4 pb-10 md:pb-12 rounded-sm">
                  <div className="relative" style={{ 
                    background: '#f0f0f0'
                  }}>
                    <img 
                      src="/src/assets/massonry/MRK09214.jpg"
                      alt="Beloved"
                      className="w-full h-56 md:h-64 object-cover"
                      loading="lazy"
                    />
                    {/* Tape effect */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-yellow-100/60 backdrop-blur-sm border-l border-r border-yellow-200/40 rotate-2" 
                      style={{ 
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)'
                      }}
                    />
                  </div>
                  <div className="mt-3 md:mt-4 text-center">
                    <p className="text-gray-700 font-handwriting text-lg md:text-xl" style={{ fontFamily: 'Kalam, cursive' }}>
                      Beloved
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-20 px-4 md:px-6 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Our Story
              </h2>
              <div className="flex items-center justify-center gap-4">
                <div className="w-16 h-px bg-[#e05d38]" />
                <svg className="w-4 h-4 text-[#e05d38]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                <div className="w-16 h-px bg-[#e05d38]" />
              </div>
            </div>

            <div className="space-y-24">
              {storyMilestones.map((milestone, index) => (
                <div 
                  key={milestone.number}
                  className={`flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-8 items-center`}
                >
                  <div className="w-full md:w-1/2">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                      <img 
                        src={milestone.image}
                        alt={milestone.title}
                        className="w-full h-80 object-cover"
                      />
                      <div className="absolute top-4 left-4 w-12 h-12 bg-[#e05d38] rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xl">{milestone.number}</span>
                      </div>
                    </div>
                  </div>
                  <div className="w-full md:w-1/2">
                    <div className="bg-[#252b3b] rounded-2xl p-8 border border-gray-700/50">
                      <h3 className="text-2xl font-semibold text-white mb-4">
                        {milestone.title}
                      </h3>
                      <p className="text-gray-400 leading-relaxed">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Love Quote */}
            <div className="mt-24 text-center max-w-3xl mx-auto bg-[#252b3b] rounded-2xl p-12 border border-gray-700/50">
              <svg className="w-12 h-12 text-[#e05d38] mx-auto mb-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
              </svg>
              <p className="text-xl text-gray-300 mb-4 italic">
                "Above all, clothe yourselves with love, which binds us all together in perfect harmony."
              </p>
              <p className="text-[#e05d38] font-medium">Colossians 3:14</p>
            </div>
          </div>
        </section>

        {/* Wedding Day Timeline */}
        <section className="py-20 px-4 md:px-6 bg-[#252b3b]/30 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Our Wedding Day
              </h2>
              <p className="text-gray-400 text-lg">
                Join us as we celebrate our love story
              </p>
            </div>

            <div className="space-y-8">
              {timeline.map((event, index) => (
                <div 
                  key={index}
                  className="flex flex-col md:flex-row gap-6 bg-[#252b3b] rounded-xl p-6 border border-gray-700/50 hover:border-[#e05d38]/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#e05d38] rounded-full flex items-center justify-center flex-shrink-0">
                      {event.icon}
                    </div>
                    <div className="text-[#e05d38] font-bold text-lg whitespace-nowrap">
                      {event.time}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {event.title}
                    </h3>
                    <p className="text-gray-400">
                      {event.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Venue Section */}
        <section className="py-20 px-4 md:px-6 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                {venue.title}
              </h2>
              <p className="text-gray-400 text-lg">{venue.subtitle}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8 w-full">
              <div className="rounded-2xl overflow-hidden shadow-2xl h-full min-h-[300px] md:min-h-[400px] w-full">
                <img 
                  src={venue.image}
                  alt={venue.name}
                  className="w-full h-full object-cover max-w-full"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-col justify-center bg-[#252b3b] rounded-2xl p-6 md:p-8 border border-gray-700/50 w-full">
                <h3 className="text-3xl font-semibold text-white mb-2">
                  {venue.name}
                </h3>
                <p className="text-[#e05d38] text-sm mb-6 italic">
                  Ceremony & Reception
                </p>
                <div className="space-y-4 text-gray-400">
                  <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-[#e05d38] flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div>
                      <p className="text-white font-medium mb-1">Address</p>
                      <p>{venue.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-[#e05d38] flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-white font-medium mb-1">Ceremony</p>
                      <p>3:00 PM - Please arrive 15 minutes early</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-[#e05d38] flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-white font-medium mb-1">One Venue</p>
                      <p>Both ceremony and reception will be held at the same location for your convenience</p>
                    </div>
                  </div>
                </div>
                <button className="mt-6 px-6 py-3 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium">
                  Get Directions
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Attire Guide Section */}
        <section className="py-20 px-4 md:px-6 bg-[#252b3b]/30 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Attire Guide
              </h2>
              <p className="text-gray-400 text-lg mb-2">
                Dress to impress in our wedding colors
              </p>
              <p className="text-gray-500 text-sm">
                Semi-formal attire recommended
              </p>
            </div>

            {/* Two Cards Layout */}
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Principal Sponsors Card */}
              <div className="bg-[#252b3b] rounded-2xl p-8 border border-gray-700/50 w-full">
                <h3 className="text-2xl font-serif text-white mb-4 text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
                  For Principal Sponsors
                </h3>
                <p className="text-gray-400 text-center mb-6">
                  Formal Attire
                </p>
                <div className="space-y-4">
                  <div>
                    <p className="text-white font-medium mb-2">Ladies</p>
                    <p className="text-gray-400 text-sm">
                      Formal Dress
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-700/50">
                    <p className="text-white font-medium mb-2">Gentlemen</p>
                    <p className="text-gray-400 text-sm">
                      Barong Tagalog
                    </p>
                  </div>
                </div>
              </div>

              {/* Guests Card */}
              <div className="bg-[#252b3b] rounded-2xl p-8 border border-gray-700/50 w-full">
                <h3 className="text-2xl font-serif text-white mb-4 text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
                  For Guests
                </h3>
                <p className="text-gray-400 text-center mb-6">
                  Semi-Formal Attire
                </p>
                <div className="space-y-4">
                  <div>
                    <p className="text-white font-medium mb-2">Ladies</p>
                    <p className="text-gray-400 text-sm">
                      Semi-formal Dress
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-700/50">
                    <p className="text-white font-medium mb-2">Gentlemen</p>
                    <p className="text-gray-400 text-sm">
                      Polo/Longsleeves Polo/Polo Shirt
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Color Palette Section */}
            <div className="bg-[#1a1f2e] rounded-2xl p-8 md:p-12 border border-gray-700/50">
              <h3 className="text-2xl md:text-3xl font-serif text-white mb-6 text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
                Recommended Color Palette
              </h3>
              <p className="text-gray-400 text-center mb-8 text-sm md:text-base">
                Consider these elegant colors when choosing your attire
              </p>
              
              {/* Color Swatches */}
              <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8 mb-8">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#F2C9AE' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#F2C9AE</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#E4AF99' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#E4AF99</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#DD9969' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#DD9969</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#D67C54' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#D67C54</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#BF5E3B' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#BF5E3B</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-gray-700/50 shadow-xl transition-transform hover:scale-110" style={{ backgroundColor: '#9E5F35' }}></div>
                  <span className="text-gray-400 text-xs mt-2">#9E5F35</span>
                </div>
              </div>

              {/* Additional Notes */}
              <div className="bg-[#252b3b]/50 rounded-lg p-6 border border-gray-700/30">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-white font-medium mb-2">Please Note</p>
                    <ul className="text-gray-400 text-sm space-y-1">
                      <li>• Kindly avoid wearing black or white clothing</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Photo Gallery - Masonry Layout */}
        <section className="py-20 px-4 md:px-6 bg-[#1a1f2e] overflow-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Our Moments
              </h2>
              <p className="text-gray-400 text-lg">
                Capturing our love story before we say "I do"
              </p>
            </div>

            {/* Masonry Grid - Respects image orientation */}
            <div className="columns-2 md:columns-3 lg:columns-4 gap-3 md:gap-4 w-full">
              {galleryImages.map((image, index) => (
                <div 
                  key={index}
                  className="relative break-inside-avoid mb-3 md:mb-4 rounded-xl overflow-hidden shadow-lg group cursor-pointer w-full"
                >
                  <img 
                    src={image}
                    alt={`Gallery ${index + 1}`}
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-110 max-w-full"
                    loading="lazy"
                    onLoad={(e) => {
                      const img = e.currentTarget
                      const isPortrait = img.naturalHeight > img.naturalWidth
                      // Add a data attribute for styling if needed
                      img.setAttribute('data-orientation', isPortrait ? 'portrait' : 'landscape')
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Entourage Section */}
        <section className="py-20 px-4 md:px-6 bg-[#252b3b]/30 overflow-hidden">
          <div className="max-w-6xl mx-auto w-full">
            {/* Title */}
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Entourage
              </h2>
            </div>

            {/* Wedding Officiant - First */}
            <div className="mb-16 max-w-md mx-auto">
              <div className="bg-[#252b3b] rounded-2xl p-8 border border-gray-700/50 text-center">
                <h3 className="text-xl font-serif text-[#e05d38] mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Wedding Officiant
                </h3>
                <p className="text-gray-300">Rev. Father Miguel A. Suñghiran</p>
              </div>
            </div>

            {/* Parents Section */}
            <div className="mb-16">
              <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
                {/* Parents of the Groom */}
                <div className="text-center">
                  <h3 className="text-lg font-serif text-[#e05d38] mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Parents of the Groom
                  </h3>
                  <div className="space-y-2 text-gray-300">
                    <p>Cynthia Arce</p>
                    <p>Rodolfo Domingo Jr.</p>
                  </div>
                </div>

                {/* Parents of the Bride */}
                <div className="text-center">
                  <h3 className="text-lg font-serif text-[#e05d38] mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Parents of the Bride
                  </h3>
                  <div className="space-y-2 text-gray-300">
                    <p>Rosario Collado</p>
                    <p>Ruben Collado</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Principal Sponsors */}
            <div className="mb-16">
              <h3 className="text-2xl font-serif text-white mb-8 text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
                Principal Sponsors
              </h3>
              <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {/* Left Column */}
                <div className="text-center space-y-2 text-gray-300">
                  <p>Hon. Walfredo "Arman" Dimaguila</p>
                  <p>Mr. Rico Arce</p>
                  <p>Mr. Rodolfo Del Rosario</p>
                  <p>Mr. Victor Abion</p>
                  <p>Mr. Eduardo Lalic</p>
                  <p>Mr. Billy Joe Tiedra</p>
                  <p>Mr. Elmer Mangaliag</p>
                </div>

                {/* Right Column */}
                <div className="text-center space-y-2 text-gray-300">
                  <p>Hon. Lourdes Dimaguila</p>
                  <p>Mrs. Mary Katherine Arce</p>
                  <p>Mrs. Ana Atuang</p>
                  <p>Mrs. Soccoro Domingo</p>
                  <p>Mrs. Emmylou Gloriani</p>
                  <p>Mrs. Bessie Lalic</p>
                  <p>Mrs. Shyla Tiedra</p>
                  <p>Hon. Emi Caloto-Rubiano</p>
                </div>
              </div>
            </div>

            {/* Secondary Sponsors */}
            <div className="mb-16">
              <h3 className="text-2xl font-serif text-white mb-8 text-center" style={{ fontFamily: 'Playfair Display, serif' }}>
                Secondary Sponsors
              </h3>
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {/* Candle */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Candle</h4>
                  <div className="space-y-2 text-gray-300">
                    <p>Celine Kaye Portes</p>
                    <p>John Paul Dominic Portes</p>
                  </div>
                </div>

                {/* Veil */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Veil</h4>
                  <div className="space-y-2 text-gray-300">
                    <p>Melody Collado</p>
                    <p>Robin Collado</p>
                  </div>
                </div>

                {/* Cord */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Cord</h4>
                  <div className="space-y-2 text-gray-300">
                    <p>Maria Christina Visaya</p>
                    <p>Christian Visaya</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Matron of Honor & Best Man */}
            <div className="mb-12">
              <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
                {/* Matron of Honor */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Matron of Honor</h4>
                  <p className="text-gray-300">Maria Christina Visaya</p>
                </div>

                {/* Best Man */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Best Man</h4>
                  <p className="text-gray-300">Carlo Roxame</p>
                </div>
              </div>
            </div>

            {/* Bridesmaids & Groomsmen */}
            <div className="mb-12">
              <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
                {/* Bridesmaids */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-4">Bridesmaids</h4>
                  <div className="space-y-2 text-gray-300">
                    <p>Alchea Ortega</p>
                    <p>Chelsey Ramos</p>
                    <p>Marly Pepito</p>
                    <p>Tristan Ann Nick</p>
                    <p>Charlene Visaya</p>
                    <p>Aubrey Piñero</p>
                    <p>Michelle Aming</p>
                    <p>Gessa Marie Enartes</p>
                  </div>
                </div>

                {/* Groomsmen */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-4">Groomsmen</h4>
                  <div className="space-y-2 text-gray-300">
                    <p>Carlo Roxame</p>
                    <p>Kent Piñero</p>
                    <p>Marc Lawenko</p>
                    <p>Christian San Juan</p>
                    <p>Stephen Cuyos</p>
                    <p>Peter Ryan Capanzana</p>
                    <p>Hezekiah Benjamin</p>
                    <p>Francis Villanueva</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bearers */}
            <div className="mb-12">
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {/* Bible Bearer */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Bible Bearer</h4>
                  <p className="text-gray-300">Daiden Keith Domingo</p>
                </div>

                {/* Coin Bearer */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Coin Bearer</h4>
                  <p className="text-gray-300">Bryelle Jefferson Cruz</p>
                </div>

                {/* Ring Bearer */}
                <div className="text-center">
                  <h4 className="text-[#e05d38] font-semibold mb-3">Ring Bearer</h4>
                  <p className="text-gray-300">Kenzo Kelly Collado</p>
                </div>
              </div>
            </div>

            {/* Flower Girls */}
            <div className="mb-12">
              <div className="text-center max-w-md mx-auto">
                <h4 className="text-[#e05d38] font-semibold mb-4">Flower Girls</h4>
                <div className="space-y-2 text-gray-300">
                  <p>Austene Rocha Collado</p>
                  <p>Kaylee Ann Mangaliag</p>
                  <p>Ashlee Domingo</p>
                </div>
              </div>
            </div>

            {/* Little Radio */}
            <div className="max-w-md mx-auto">
              <div className="text-center">
                <h4 className="text-[#e05d38] font-semibold mb-4">Little Radio</h4>
                <div className="space-y-2 text-gray-300">
                  <p>Shane Aengelo Collado</p>
                  <p>Gabriel Josh Collado</p>
                  <p>Yhannie Jireh Collado</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RSVP Section - Only show if family token is present and valid */}
        {familyToken && invitationData && (
          <section className="py-20 px-4 md:px-6 overflow-hidden">
            <div className="max-w-2xl mx-auto w-full">
              <div className="bg-[#252b3b] rounded-2xl p-12 border border-gray-700/50 text-center">
                <svg className="w-16 h-16 text-[#e05d38] mx-auto mb-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                <h2 className="text-4xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Please RSVP
                </h2>
                <p className="text-gray-400 mb-2">RSVP Deadline: November 30, 2025</p>
                <p className="text-gray-300 mb-8 text-lg">
                  Your presence would make our day complete
                </p>
                {!rsvpSubmitted && (
                  <p className="text-gray-400 mb-8">
                    Please confirm your attendance by clicking the button below. We're excited to celebrate this special moment with you!
                  </p>
                )}
                
                {rsvpSubmitted ? (
                  <div className="space-y-6">
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6">
                      <div className="flex items-center justify-center gap-2 text-green-400 mb-2">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium text-lg">Thank you! Your RSVP has been received.</span>
                      </div>
                      <p className="text-green-400/80 text-sm text-center">
                        We've received your response and can't wait to celebrate with you!
                      </p>
                    </div>
                    <button 
                      onClick={handleRsvpClick}
                      disabled={loadingInvitation}
                      className="px-8 py-4 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium text-lg shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loadingInvitation ? (
                        <span className="flex items-center gap-2">
                          <LoadingSpinner size="sm" />
                          Loading...
                        </span>
                      ) : (
                        'Update RSVP'
                      )}
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={handleRsvpClick}
                    disabled={loadingInvitation}
                    className="px-8 py-4 bg-[#e05d38] hover:bg-[#c94d2a] text-white rounded-lg transition-colors font-medium text-lg shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingInvitation ? (
                      <span className="flex items-center gap-2">
                        <LoadingSpinner size="sm" />
                        Loading...
                      </span>
                    ) : (
                      'RSVP'
                    )}
                  </button>
                )}
                
                <p className="text-sm text-gray-500 mt-6">
                  Can't wait to celebrate with you! If you have any questions or special dietary requirements, please let us know.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* FAQ Section */}
        <section className="py-20 px-4 md:px-6 bg-[#252b3b]/30 overflow-hidden">
          <div className="max-w-4xl mx-auto w-full">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-serif text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
                Frequently Asked Questions
              </h2>
              <p className="text-gray-400 text-base md:text-lg">
                We've compiled answers to the most common questions about our wedding day. If you have additional questions, please don't hesitate to contact us.
              </p>
            </div>

            <div className="space-y-4">
              {/* FAQ 1 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 0 ? null : 0)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-white font-medium">What happens during the ceremony?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform ${openFaqIndex === 0 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 0 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>The ceremony will include traditional wedding vows, exchange of rings, and special blessings. Our officiant, Rev. Fidel Guinmapang, will guide the ceremony. The entire ceremony is expected to last approximately 45 minutes to an hour.</p>
                  </div>
                )}
              </div>

              {/* FAQ 2 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 1 ? null : 1)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white font-medium">What time should I arrive?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform ${openFaqIndex === 1 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 1 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>The ceremony begins promptly at 3:00 PM. We recommend arriving at least 15-20 minutes early to allow time for parking, finding your seat, and settling in before the ceremony starts.</p>
                  </div>
                )}
              </div>

              {/* FAQ 3 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 2 ? null : 2)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="text-white font-medium">Can I bring someone with me?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform ${openFaqIndex === 2 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 2 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>Due to venue capacity and catering arrangements, we can only accommodate the guests formally invited. Please check your invitation for the number of seats reserved under your name. If you have any questions about your invitation, please contact us directly.</p>
                  </div>
                )}
              </div>

              {/* FAQ 4 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 3 ? null : 3)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span className="text-white font-medium">When is the appropriate time to leave?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform ${openFaqIndex === 3 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 3 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>The reception will conclude around 9:00 PM. However, you're welcome to stay and celebrate with us for the entire evening! If you need to leave early, we understand. Just try to do so discreetly during a transition between activities rather than during speeches or special dances.</p>
                  </div>
                )}
              </div>

              {/* FAQ 5 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 4 ? null : 4)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span className="text-white font-medium">Do we really need to RSVP?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform ${openFaqIndex === 4 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 4 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>Yes, please! Your RSVP helps us finalize our headcount for catering, seating arrangements, and other important details. We kindly request that you respond by November 30, 2025, so we can ensure everything is perfectly prepared for your attendance.</p>
                  </div>
                )}
              </div>

              {/* FAQ 6 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 5 ? null : 5)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span className="text-white font-medium text-sm md:text-base">I already answered YES to the RSVP but something came up and cannot attend anymore. What should I do?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${openFaqIndex === 5 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 5 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>We understand that plans can change! Please contact us as soon as possible to let us know. You can also update your RSVP through the invitation link we sent you. This will help us adjust our arrangements accordingly. We'll miss celebrating with you, but we appreciate you letting us know.</p>
                  </div>
                )}
              </div>

              {/* FAQ 7 */}
              <div className="bg-[#252b3b] rounded-lg border border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === 6 ? null : 6)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1a1f2e] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-[#e05d38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white font-medium text-sm md:text-base">I already said no to the RSVP but my schedule cleared up and I can attend now. What should I do?</span>
                  </div>
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${openFaqIndex === 6 ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openFaqIndex === 6 && (
                  <div className="px-6 pb-4 text-gray-400 text-sm md:text-base border-t border-gray-700/30 pt-4 animate-fadeInUp">
                    <p>That's wonderful news! We'd love to have you join us. Please contact us directly as soon as possible so we can check if we can accommodate the change. You can also try updating your RSVP through your invitation link. Due to final catering counts, we'll do our best to include you, but please reach out to us first to confirm availability.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-4 md:px-6 border-t border-gray-700/50 overflow-hidden">
          <div className="max-w-6xl mx-auto text-center w-full">
            <div className="mb-6">
              <h3 className="text-2xl font-serif text-white mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                Jude & Amor
              </h3>
              <p className="text-gray-400">We're grateful to have you as part of our story</p>
            </div>
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-16 h-px bg-gray-700" />
              <svg className="w-5 h-5 text-[#e05d38]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
              <div className="w-16 h-px bg-gray-700" />
            </div>
            <p className="text-sm text-gray-500 mb-6">
              With love and gratitude
            </p>
            
            {/* Credits */}
            <div className="pt-6 border-t border-gray-700/30 mb-6">
              <p className="text-xs text-gray-600">
                Website designed by Herald Jude T. Magbanua of SprintyDigital
              </p>
            </div>
          </div>
        </footer>
        
        {/* RSVP Modal */}
        {showRsvpModal && invitationData && (
          <RsvpForm
            invitation={invitationData}
            onClose={() => setShowRsvpModal(false)}
            onSubmit={handleRsvpSubmit}
          />
        )}
      </div>
  )
}
