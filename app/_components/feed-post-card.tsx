"use client";

import { Heart } from "lucide-react";
import Image from "next/image";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/pt-br";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FeedPost } from "@/app/_lib/api/client-fetch";

dayjs.extend(relativeTime);
dayjs.locale("pt-br");

interface FeedPostCardProps {
  post: FeedPost;
  onLike: (postId: string, liked: boolean) => void;
}

export function FeedPostCard({ post, onLike }: FeedPostCardProps) {
  const initials = post.userName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarImage src={post.userImageUrl} alt={post.userName} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-heading text-sm font-semibold text-foreground">
            {post.userName}
          </span>
          <span className="text-xs text-muted-foreground">
            {dayjs(post.createdAt).fromNow()}
          </span>
        </div>
      </div>

      {post.workoutDayName && (
        <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2">
          <span className="text-xs font-semibold text-primary">
            🏋️ {post.workoutDayName}
          </span>
        </div>
      )}

      <p className="text-sm text-foreground leading-relaxed">{post.content}</p>

      {post.imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl">
          <Image
            src={post.imageUrl}
            alt="Post image"
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 px-2"
          onClick={() => onLike(post.id, post.likedByMe)}
        >
          <Heart
            className={cn(
              "size-4",
              post.likedByMe
                ? "fill-destructive text-destructive"
                : "text-muted-foreground"
            )}
          />
          <span
            className={cn(
              "text-xs font-medium",
              post.likedByMe ? "text-destructive" : "text-muted-foreground"
            )}
          >
            {post.likesCount}
          </span>
        </Button>
      </div>
    </div>
  );
}
