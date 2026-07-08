import { NextResponse } from 'next/server';
import { addPurchaseDocument } from '@/lib/purchase-transaction-data';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const transaction_id = formData.get('transaction_id') as string;
    const document_type = formData.get('document_type') as any;
    const file = formData.get('file') as File;
    
    if (!transaction_id || !document_type || !file) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // In a real app, we would upload to S3/Storage here
    const newDoc = addPurchaseDocument({
      transaction_id,
      document_type,
      file_url: `/uploads/${file.name}`,
      file_name: file.name,
      uploaded_by: 'staff',
    });
    
    return NextResponse.json(newDoc, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }
}
