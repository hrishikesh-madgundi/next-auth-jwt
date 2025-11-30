import { dbConnect } from "@/lib/db";
import { redirect } from 'next/navigation';



export default async function Home() {
  await dbConnect();
  redirect('/login');
}
