import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { authClient } from "@/app/_lib/auth-client";
import {
  listFeedPosts,
  listMyWorkoutSessions,
} from "@/app/_lib/api/fetch-generated";
import { BottomNav } from "@/app/_components/bottom-nav";
import { FeedClient } from "./_components/feed-client";

export default async function FeedPage() {
  const session = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });

  if (!session.data?.user) redirect("/auth");

  const [feedResult, sessionsResult] = await Promise.all([
    listFeedPosts(),
    listMyWorkoutSessions(),
  ]);

  if (feedResult.status !== 200) {
    throw new Error("Failed to fetch feed");
  }

  const workoutSessions =
    sessionsResult.status === 200 ? sessionsResult.data.sessions : [];

  return (
    <div className="flex min-h-svh flex-col bg-background pb-24">
      <div className="sticky top-0 z-10 border-b border-border bg-background px-5 py-4">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Feed
        </h1>
      </div>

      <div className="flex flex-col gap-4 px-5 py-4">
        <FeedClient
          initialPosts={feedResult.data.posts}
          initialNextCursor={feedResult.data.nextCursor}
          workoutSessions={workoutSessions}
          userName={session.data.user.name ?? ""}
          userImageUrl={session.data.user.image ?? undefined}
        />
      </div>

      <BottomNav />
    </div>
  );
}
