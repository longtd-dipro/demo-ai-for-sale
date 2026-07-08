import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { eventId } = await request.json()

    if (!eventId) {
      return NextResponse.json({ error: 'eventId is required' }, { status: 400 })
    }

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Generate a mock future deadline (e.g. +3 days)
    const deadline = new Date()
    deadline.setDate(deadline.getDate() + 3)
    const formattedDeadline = deadline.toISOString().split('T')[0]

    return NextResponse.json({
      success: true,
      data: {
        paymentUrl: `https://mock.payment.gateway/checkout/${eventId}_${Date.now()}`,
        paymentDeadline: formattedDeadline,
        paymentExpired: false
      }
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
