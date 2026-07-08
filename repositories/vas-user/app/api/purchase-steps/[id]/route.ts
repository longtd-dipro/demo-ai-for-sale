import { NextRequest, NextResponse } from 'next/server';
import { updatePurchaseStep } from '@/lib/purchase-transaction-data';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updatedStep = updatePurchaseStep(id, body);
    
    if (!updatedStep) {
      return NextResponse.json({ error: 'Step not found' }, { status: 404 });
    }
    
    return NextResponse.json(updatedStep);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
