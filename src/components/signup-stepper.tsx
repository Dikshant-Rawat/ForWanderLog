'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import AccountPage from '@/components/AccountPage'
import WanderLicenseForm from '@/components/wander-license/WanderLicenseForm'
import { button } from '@/components/site'

export default function SignupStepper() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [step, setStep] = useState<'account' | 'license'>('account')
  const [error, setError] = useState<string | null>(null)

  // Wait for auth to load
  useEffect(() => {
    if (!loading) return
    const interval = setInterval(async () => {
      const { loading: newLoading, user: newUser } = useAuth()
      if (!newLoading && newUser) {
        clearInterval(interval)
        setError(null)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [loading])

  // If already onboarded, redirect to explore
  useEffect(() => {
    if (user) {
      const metadata = user.user_metadata as { hasCompletedOnboarding?: boolean }
      if (metadata?.hasCompletedOnboarding) {
        router.push('/explore')
      }
    }
  }, [user, router])

  if (loading) return null

  // If already onboarded, redirect to explore
  if (user && (user.user_metadata as { hasCompletedOnboarding?: boolean })?.hasCompletedOnboarding) {
    router.push('/explore')
    return null
  }

  // Step 1: Account creation - use AccountPage with signUp=true
  if (step === 'account') {
    return (
      <AccountPage signUp={true} />
    )
  }

  // Step 2: Wander License / ID Card (only for signup, not for signin)
  if (step === 'license') {
    return <WanderLicenseForm />
  }

  // Fallback
  return <div>Sign up / in</div>
}