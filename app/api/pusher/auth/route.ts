import { NextRequest, NextResponse } from 'next/server'
import { pusherServer } from '@/lib/pusher-server'
import { jwtVerify } from 'jose'
import { getTokenFromCookie } from '@/lib/utils'
import { JWT_SECRET } from '@/lib/constants'

export async function POST(req: NextRequest) {
  try {
    // Get token from cookies
    const token = getTokenFromCookie(req)
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify token
    const { payload } = await jwtVerify(token, JWT_SECRET)
    const userId = payload.userId as string

    const body = await req.text()
    const params = new URLSearchParams(body)
    const socketId = params.get('socket_id')
    const channel = params.get('channel_name')

    if (!socketId || !channel) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    // Check if user is authorized for this channel
    const expectedChannel = `private-user-${userId}`
    if (channel !== expectedChannel) {
      return NextResponse.json({ error: 'Unauthorized for this channel' }, { status: 403 })
    }

    // Authenticate the user for the channel
    const auth = pusherServer.authenticate(socketId, channel, {
      user_id: userId,
      user_info: {
        id: userId,
      },
    })

    return NextResponse.json(auth)
  } catch (error) {
    console.error('Pusher auth error:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 })
  }
}