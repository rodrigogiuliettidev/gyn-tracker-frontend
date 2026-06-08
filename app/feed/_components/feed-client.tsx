"use client";

import { useState, useTransition } from "react";
import { FeedPostCard } from "@/app/_components/feed-post-card";
import { CreateFeedPostForm } from "@/app/_components/create-feed-post-form";
import type { ListMyWorkoutSessions200SessionsItem } from "@/app/_lib/api/fetch-generated";
import {
  type FeedPost,
  clientListFeedPosts,
  clientCreateFeedPost,
  clientLikeFeedPost,
  clientUnlikeFeedPost,
} from "@/app/_lib/api/client-fetch";

interface FeedClientProps {
  initialPosts: FeedPost[];
  initialNextCursor?: string;
  workoutSessions: ListMyWorkoutSessions200SessionsItem[];
  userName: string;
  userImageUrl?: string;
}

export function FeedClient({
  initialPosts,
  initialNextCursor,
  workoutSessions,
  userName,
  userImageUrl,
}: FeedClientProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, startLoadMore] = useTransition();

  const handleCreatePost = async (values: {
    content: string;
    imageUrl?: string;
    workoutSessionId?: string;
  }) => {
    const result = await clientCreateFeedPost(values);
    if (result.status === 201) {
      setPosts((prev) => [result.data, ...prev]);
    }
  };

  const handleLike = (postId: string, liked: boolean) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              likedByMe: !liked,
              likesCount: liked ? post.likesCount - 1 : post.likesCount + 1,
            }
          : post
      )
    );

    if (liked) {
      clientUnlikeFeedPost(postId);
    } else {
      clientLikeFeedPost(postId);
    }
  };

  const handleLoadMore = () => {
    if (!nextCursor) return;
    startLoadMore(async () => {
      const result = await clientListFeedPosts(nextCursor);
      if (result.status === 200) {
        setPosts((prev) => [...prev, ...result.data.posts]);
        setNextCursor(result.data.nextCursor);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <CreateFeedPostForm
        userName={userName}
        userImageUrl={userImageUrl}
        workoutSessions={workoutSessions}
        onSubmit={handleCreatePost}
      />

      {posts.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <span className="text-3xl">🏋️</span>
          <p className="font-heading text-base font-semibold text-foreground">
            Nenhum post ainda
          </p>
          <p className="text-sm text-muted-foreground">
            Seja o primeiro a compartilhar um treino!
          </p>
        </div>
      )}

      {posts.map((post) => (
        <FeedPostCard key={post.id} post={post} onLike={handleLike} />
      ))}

      {nextCursor && (
        <button
          onClick={handleLoadMore}
          disabled={isLoadingMore}
          className="py-3 text-center text-sm font-medium text-primary disabled:opacity-50"
        >
          {isLoadingMore ? "Carregando..." : "Ver mais posts"}
        </button>
      )}
    </div>
  );
}
