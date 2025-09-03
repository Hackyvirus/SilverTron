// app/api/chat/previews/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
  }

  try {
    // Get all messages involving the user
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      orderBy: {
        timestamp: 'desc',
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
        receiver: {
          include: {
            profile: true,
          },
        },
      },
    })

    // Group messages by conversation (other user)
    const conversationMap = new Map<string, {
      otherUserId: string
      lastMessage: any
      unreadCount: number
    }>()

    for (const message of messages) {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId
      
      if (!conversationMap.has(otherUserId)) {
        // Count unread messages for this conversation
        const unreadCount = await prisma.chatMessage.count({
          where: {
            senderId: otherUserId,
            receiverId: userId,
            // Add a "read" field to your schema if you want proper read status
            // For now, we'll just count all messages from the other user
          },
        })

        conversationMap.set(otherUserId, {
          otherUserId,
          lastMessage: message,
          unreadCount,
        })
      }
    }

    // Convert to chat previews format
    const chatPreviews = await Promise.all(
      Array.from(conversationMap.values()).map(async (conv) => {
        // Get the other user's profile
        const otherProfile = await prisma.profile.findUnique({
          where: { userId: conv.otherUserId },
        })

        if (!otherProfile) return null

        return {
          userId: conv.otherUserId,
          profile: otherProfile,
          lastMessage: {
            id: conv.lastMessage.id,
            senderId: conv.lastMessage.senderId,
            receiverId: conv.lastMessage.receiverId,
            message: conv.lastMessage.message,
            timestamp: conv.lastMessage.timestamp,
            senderProfile: conv.lastMessage.sender.profile,
            receiverProfile: conv.lastMessage.receiver.profile,
          },
          unreadCount: conv.unreadCount,
        }
      })
    )

    // Filter out null values and sort by latest message timestamp
    const validPreviews = chatPreviews
      .filter(preview => preview !== null)
      .sort((a, b) => new Date(b!.lastMessage.timestamp).getTime() - new Date(a!.lastMessage.timestamp).getTime())

    return NextResponse.json(validPreviews)
  } catch (error) {
    console.error('❌ Failed to load chat previews:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}