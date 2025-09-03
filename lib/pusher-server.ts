// lib/pusher-server.ts
import Pusher from 'pusher'

// Validate environment variables
const requiredEnvVars = {
  appId: process.env.PUSHER_APP_ID,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
}

// Check for missing environment variables
const missingVars = Object.entries(requiredEnvVars)
  .filter(([_, value]) => !value)
  .map(([key]) => key)

if (missingVars.length > 0) {
  console.error('❌ Missing Pusher environment variables:', missingVars)
  console.error('Required variables: PUSHER_APP_ID, NEXT_PUBLIC_PUSHER_KEY, PUSHER_SECRET, NEXT_PUBLIC_PUSHER_CLUSTER')
}

export const pusherServer = new Pusher({
  appId: requiredEnvVars.appId!,
  key: requiredEnvVars.key!,
  secret: requiredEnvVars.secret!,
  cluster: requiredEnvVars.cluster!,
  useTLS: true,
})

// Export a helper function to check if Pusher is properly configured
export const isPusherConfigured = () => {
  return missingVars.length === 0
}