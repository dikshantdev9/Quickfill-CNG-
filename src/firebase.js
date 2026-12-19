import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCDLtijCMqXfstcINceI7Eo_zclFVivmqA',
  authDomain: 'cng-4bb37.firebaseapp.com',
  projectId: 'cng-4bb37',
  storageBucket: 'cng-4bb37.firebasestorage.app',
  messagingSenderId: '87511645336',
  appId: '1:87511645336:web:30ec56749079368b0164ed',
  measurementId: 'G-5KKSWEDV3K',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
