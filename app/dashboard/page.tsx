// app/dashboard/page.tsx - Protected dashboard with awaited cookies
import { cookies } from 'next/headers';  // Correct import
import { redirect } from 'next/navigation';
import jwt from 'jsonwebtoken';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const JWT_SECRET = process.env.JWT_SECRET!;

export default async function Dashboard() {  // Already async—good!
  const cookieStore = await cookies();  // Await here: Unwraps Promise
  const token = cookieStore.get('authToken')?.value;

  if (!token) {
    redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string; role: string; name?: string };
    return (
      <div className="min-h-screen p-8 bg-gray-50">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Welcome, {decoded.name || 'User'}!</CardTitle>
            <p>Email: {decoded.email}</p>
            <p>Role: {decoded.role}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {decoded.role === 'admin' && <p>Admin: Full access.</p>}
            {decoded.role === 'vendor' && <p>Vendor: Manage products.</p>}
            {decoded.role === 'customer' && <p>Customer: Browse & shop.</p>}
            <form action="/api/logout" method="POST">
              <Button type="submit" className="w-full">Logout</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error('Dashboard JWT error:', error);
    redirect('/login');
  }
}