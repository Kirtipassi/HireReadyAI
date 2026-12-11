import { auth, currentUser } from "@clerk/nextjs/server";

export async function requireUserEmail() {
  const { userId } = auth();
  if (!userId) return null;
  const user = await currentUser();
  return user?.primaryEmailAddress?.emailAddress || null;
}
