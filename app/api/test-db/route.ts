// app/api/test-db/route.ts - Quick DB/Model test
import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';

export async function GET() {
  try {
    console.log('🧪 Test: Starting DB connect...');
    await dbConnect();
    console.log('🧪 Test: DB connected!');

    // Test model (create dummy user)
    const testUser = new User({ name: 'Test', email: 'test-dummy@example.com', password: 'temp123', role: 'customer' });
    await testUser.save();
    console.log('🧪 Test: User saved! ID:', testUser._id);

    // Cleanup
    await User.findByIdAndDelete(testUser._id);

    return NextResponse.json({ message: 'DB + Model OK!', userId: testUser._id });
  } catch (error) {
    console.error('🧪 Test ERROR:', error);  // Logs full stack
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}