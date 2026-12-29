'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'

// Simple timestamp-based filename generator
const generateFileName = (userId: string | null, ext: string) => {
  const timestamp = Date.now()
  const randomPart = Math.random().toString(36).substr(2, 8)
  return `licenses/${userId || 'temp'}/${timestamp}-${randomPart}.${ext}`
}

// Vibe options for the dropdown
const VibeOptions = [
  { label: 'Slow Traveler', value: 'chill' },
  { label: 'Night Owl', value: 'lively' },
  { label: 'Café Hopper', value: 'romantic' },
  { label: 'Road Tripper', value: 'work_friendly' },
  { label: 'Street Photographer', value: 'family_friendly' },
  { label: 'Nature Seeker', value: 'hidden_gem' },
] as const

type Vibe = typeof VibeOptions[number]['value']

interface LicenseFormState {
  fullName: string
  username: string
  homeBase: string
  vibe: Vibe
  quote: string
  quoteLength: number
  photoFile: File | null
  photoPreview: string | null
  isSubmitting: boolean
  error: string | null
  step: 'account' | 'license'
}

export default function WanderLicenseForm() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [state, setState] = useState<LicenseFormState>({
    fullName: '',
    username: '',
    homeBase: '',
    vibe: 'chill',
    quote: '',
    quoteLength: 0,
    photoFile: null,
    photoPreview: null,
    isSubmitting: false,
    error: null,
    step: 'license',
  })
  const imageRef = useRef<HTMLImageElement>(null)

  // Handle photo file selection
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setState(prev => ({ ...prev, error: 'Please upload a JPG, PNG, or WebP file.' }))
      return
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      setState(prev => ({ ...prev, error: 'File must be under 5MB.' }))
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setState(prev => ({
        ...prev,
        photoFile: file,
        photoPreview: e.target?.result ? e.target.result?.toString() : null,
        error: null,
      }))
    }
    reader.readAsDataURL(file)
  }

  // Handle quote input and counter
  const handleQuoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    const maxLength = 120
    const isOverMax = value.length > maxLength
    setState(prev => ({
      ...prev,
      quote: value,
      quoteLength: value.length,
      error: isOverMax ? `Quote must be maximum 120 characters (currently ${value.length}/120)` : null,
    }))
  }

  // Handle input changes for other fields
  const handleInputChange = (field: string, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value
    setState(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  // Handle vibe selection
  const handleVibeChange = (vibe: Vibe) => {
    setState(prev => ({ ...prev, vibe }))
  }

  // Submit the license form
  const handleSubmit = async () => {
    if (state.isSubmitting) return
    if (state.quoteLength > 120) {
      setState(prev => ({ ...prev, error: 'Quote must be maximum 120 characters.' }))
      return
    }
    if (!state.photoFile) {
      setState(prev => ({ ...prev, error: 'Please upload a profile photo.' }))
      return
    }
    if (!state.username) {
      setState(prev => ({ ...prev, error: 'Username is required.' }))
      return
    }
    if (!state.fullName) {
      setState(prev => ({ ...prev, error: 'Full name is required.' }))
      return
    }
    if (!state.homeBase) {
      setState(prev => ({ ...prev, error: 'Home base / city is required.' }))
      return
    }

    setState(prev => ({ ...prev, isSubmitting: true, error: null }))

    try {
      // Upload photo to Supabase Storage
      const fileExt = state.photoFile?.name?.split('.').pop() || 'jpg'
      const userId = user?.id || 'temp'
      const fileName = `licenses/${userId}/${Date.now()}-${Math.random().toString(36).substr(2, 8)}.${fileExt}`
      const { error: uploadError } = await supabase.storage
        .from('license-photos')
        .upload(fileName, state.photoFile as File, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) throw new Error(uploadError.message)

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from('license-photos')
        .getPublicUrl(fileName)

      // Update user profile with license fields
      const { error: dbError } = await supabase
        .from('users')
        .update({
          full_name: state.fullName,
          home_base: state.homeBase,
          vibe_tag: state.vibe,
          quote: state.quote,
          photo_url: urlData.publicUrl,
          username: state.username,
          profile_visibility: 'public',
        } as never)
        .eq('id', (user?.id as string) || 'temp')

      if (dbError) throw new Error(dbError.message)

      // Mark user as onboarded via user_metadata
      await supabase.auth.updateUser({
        data: {
          hasCompletedOnboarding: true,
        },
      } as never).catch(() => {})

      // Navigate to explore
      router.push('/explore')
    } catch (err: any) {
      console.error('License form error:', err)
      setState(prev => ({ ...prev, error: err.message || 'Failed to complete license. Please try again.' }))
      setState(prev => ({ ...prev, isSubmitting: false }))
    }
  }

  // If already authenticated and has license, navigate away
  useEffect(() => {
    if (user?.user_metadata?.hasCompletedOnboarding) {
      router.push('/explore')
    }
  }, [user, router])

  // Step 1: Account selection (already handled by parent)
  if (state.step === 'account') {
    return null // Account step is handled by the parent SignupStepper
  }

  // Step 2: Wander License / ID Card
  return (
    <div className="max-w-lg mx-auto p-6">
      <h2 className="font-display text-xl font-extrabold text-center mb-6">
        Your Wander License
      </h2>

      {state.error && (
        <div className="mb-4 p-3 rounded-xl border border-coral bg-coral/10 text-coral text-sm">
          {state.error}
        </div>
      )}

      <form className="space-y-4">
        {/* Profile Photo with live square preview */}
        <div>
          <label className="block text-sm font-bold mb-2">
            Profile Photo
            <span className="text-xs text-[#bebeb5]">(JPG/PNG/WebP, max 5MB)</span>
          </label>
          <input
            type="file"
            accept="image/jpeg, image/png, image/webp"
            onChange={handlePhotoChange}
            className="w-full rounded-lg border border-[#59483e] bg-[#27201c] px-3 py-2 text-sm cursor-pointer cursor-text file:mr-2 file:py-1 file:rounded-md file:border-0 file:text-sm file:font-mono"
          />
          {state.photoPreview && (
            <div className="mt-3">
              <img
                src={state.photoPreview}
                alt="Profile photo preview"
                className="w-24 h-24 rounded-lg object-cover border border-[#343634]"
              />
              <p className="mt-2 text-xs text-[#bebeb5]">Preview</p>
            </div>
          )}
        </div>

        {/* Full Name */}
        <div>
          <label className="block text-sm font-bold mb-2">Full Name</label>
          <input
            value={state.fullName}
            onChange={(e) => handleInputChange('fullName', e)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-[#59483e] bg-[#27201c] px-3 py-2 text-sm"
          />
        </div>

        {/* Username */}
        <div>
          <label className="block text-sm font-bold mb-2">Username @handle</label>
          <input
            value={state.username}
            onChange={(e) => handleInputChange('username', e)}
            placeholder="@yourhandle"
            className="w-full rounded-lg border border-[#59483e] bg-[#27201c] px-3 py-2 text-sm"
          />
        </div>

        {/* Home Base / City */}
        <div>
          <label className="block text-sm font-bold mb-2">Home Base / City</label>
          <input
            value={state.homeBase}
            onChange={(e) => handleInputChange('homeBase', e)}
            placeholder="Your city or home base"
            className="w-full rounded-lg border border-[#59483e] bg-[#27201c] px-3 py-2 text-sm"
          />
        </div>

        {/* Traveler Vibe */}
        <div>
          <label className="block text-sm font-bold mb-2">Traveler Vibe</label>
          <div className="space-y-2">
            {VibeOptions.map((option) => (
              <div
                key={option.value}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${state.vibe === option.value ? 'border-[var(--forwanderlog-primary)] bg-[var(--forwanderlog-primary)]/10' : 'border-[#59483e] hover:border-coral cursor-pointer transition-colors'}`}
                onClick={() => handleVibeChange(option.value)}
              >
                <span className="text-sm font-medium text-[#e1d2c4]">{option.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#bebeb5]">
            Slow Traveler · Night Owl · Café Hopper · Road Tripper · Street Photographer · Nature Seeker
          </p>
        </div>

        {/* Custom Quote with counter */}
        <div>
          <label className="block text-sm font-bold mb-2">
            Custom Quote
            <span className="text-xs text-[#bebeb5]">(max 120 characters)</span>
          </label>
          <textarea
            value={state.quote}
            onChange={handleQuoteChange}
            placeholder="Add a custom quote about your travels..."
            rows={3}
            className="w-full rounded-lg border border-[#59483e] bg-[#27201c] px-3 py-2 text-sm resize-none"
          />
          <div className="mt-2 flex justify-between text-xs">
            <span className="text-[#bebeb5]">{state.quoteLength}/120</span>
            {state.quoteLength > 120 && (
              <span className="text-coral">over limit</span>
            )}
          </div>
        </div>

        {/* Submit button */}
        <div className="mt-6">
          <button
            type="submit"
            disabled={state.isSubmitting}
            className={`w-full ${state.isSubmitting ? 'opacity-50 cursor-not-allowed' : 'bg-[var(--forwanderlog-primary)] text-white font-bold py-3 rounded-lg hover:bg-coral transition-colors'}`}
          >
            {state.isSubmitting ? 'Saving…' : 'Save Wander License'}
          </button>
        </div>
      </form>
    </div>
  )
}