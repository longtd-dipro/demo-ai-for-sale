import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const isEmpty = searchParams.get('empty') === 'true'

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  if (isEmpty) {
    return NextResponse.json({
      success: true,
      data: null // Representing no investments yet
    })
  }

  // Populated mock data
  return NextResponse.json({
    success: true,
    data: {
      total_asset: 54200000, // ¥54,200,000
      avg_yield: 6.8, // 6.8%
      annual_cashflow: 1250000, // ¥1,250,000/年
      total_properties: 3, // 3件
      asset_change_rate: 4.2, // +4.2% (trend)
      cf_change_rate: 1.5, // +1.5% (trend)
      sparkline_data: [420, 430, 425, 450, 480, 510, 542] // Mock trend points for the last 6 months
    }
  })
}
