const apiUrl = process.env.NEXT_PUBLIC_API_URL;

const clientFetch = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${apiUrl}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json();
  return { status: response.status, data } as T;
};

export type { ListFeedPosts200PostsItem as FeedPost } from "@/app/_lib/api/fetch-generated";
import type { ListFeedPosts200PostsItem } from "@/app/_lib/api/fetch-generated";

interface ListFeedPostsResult {
  status: number;
  data: { posts: ListFeedPosts200PostsItem[]; nextCursor?: string };
}

interface CreateFeedPostResult {
  status: number;
  data: ListFeedPosts200PostsItem;
}

export const clientListFeedPosts = (cursor?: string): Promise<ListFeedPostsResult> =>
  clientFetch<ListFeedPostsResult>(`/feed/${cursor ? `?cursor=${cursor}` : ""}`);

export const clientCreateFeedPost = (body: {
  content: string;
  imageUrl?: string;
  workoutSessionId?: string;
}): Promise<CreateFeedPostResult> =>
  clientFetch<CreateFeedPostResult>("/feed/", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const clientLikeFeedPost = (feedPostId: string): Promise<void> =>
  clientFetch(`/feed/${feedPostId}/likes`, { method: "POST" });

export const clientUnlikeFeedPost = (feedPostId: string): Promise<void> =>
  clientFetch(`/feed/${feedPostId}/likes`, { method: "DELETE" });

export type { ListUserNotes200NotesItem as UserNote } from "@/app/_lib/api/fetch-generated";
import type { ListUserNotes200NotesItem } from "@/app/_lib/api/fetch-generated";

interface ListUserNotesResult {
  status: number;
  data: { notes: ListUserNotes200NotesItem[] };
}

interface CreateUserNoteResult {
  status: number;
  data: ListUserNotes200NotesItem;
}

export const clientListUserNotes = (): Promise<ListUserNotesResult> =>
  clientFetch<ListUserNotesResult>("/me/notes");

export const clientCreateUserNote = (body: {
  title: string;
  content: string;
}): Promise<CreateUserNoteResult> =>
  clientFetch<CreateUserNoteResult>("/me/notes", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const clientDeleteUserNote = (noteId: string): Promise<void> =>
  clientFetch(`/me/notes/${noteId}`, { method: "DELETE" });
