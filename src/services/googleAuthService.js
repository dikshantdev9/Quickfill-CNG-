import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '../firebase'

function mapGoogleAuthError(err) {
  const code = err?.code || ''
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.'
    case 'auth/popup-blocked':
      return 'Browser blocked the Google sign-in popup. Please allow popups and try again.'
    case 'auth/operation-not-allowed':
      return 'Enable Google sign-in in Firebase Console → Authentication → Sign-in method → Google.'
    case 'auth/unauthorized-domain':
      return 'Add this domain under Firebase Console → Authentication → Settings → Authorized domains.'
    case 'auth/network-request-failed':
      return 'Network error reaching Google Sign-In. Please check your internet connection.'
    default:
      return err?.message || 'Google sign-in failed. Please try again.'
  }
}

export async function signInWithGoogleAccount() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    const result = await signInWithPopup(auth, provider)
    const user = result.user
    return {
      uid: user.uid,
      displayName: user.displayName || '',
      email: user.email || '',
      photoURL: user.photoURL || '',
    }
  } catch (err) {
    throw new Error(mapGoogleAuthError(err))
  }
}
