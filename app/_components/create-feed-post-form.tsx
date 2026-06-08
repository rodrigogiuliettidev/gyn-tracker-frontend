"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, X } from "lucide-react";
import { useTransition, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { ListMyWorkoutSessions200SessionsItem } from "@/app/_lib/api/fetch-generated";

const formSchema = z.object({
  content: z.string().min(1, "Escreva algo sobre o seu treino"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  workoutSessionId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface CreateFeedPostFormProps {
  userName: string;
  userImageUrl?: string;
  workoutSessions: ListMyWorkoutSessions200SessionsItem[];
  onSubmit: (values: FormValues) => Promise<void>;
}

export function CreateFeedPostForm({
  userName,
  userImageUrl,
  workoutSessions,
  onSubmit,
}: CreateFeedPostFormProps) {
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      imageUrl: "",
      workoutSessionId: undefined,
    },
  });

  const selectedSessionId = form.watch("workoutSessionId");
  const imageUrl = form.watch("imageUrl");

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const handleSubmit = (values: FormValues) => {
    startTransition(async () => {
      await onSubmit({
        ...values,
        imageUrl: values.imageUrl || undefined,
        workoutSessionId: values.workoutSessionId || undefined,
      });
      form.reset();
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex gap-3">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={userImageUrl} alt={userName} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-1 flex-col gap-3"
          >
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Conta como foi o treino de hoje..."
                      className="min-h-[80px] resize-none border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {imageUrl && (
              <div className="relative flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                <ImagePlus className="size-4 text-muted-foreground" />
                <span className="flex-1 truncate text-xs text-muted-foreground">
                  {imageUrl}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="size-5 p-0"
                  onClick={() => form.setValue("imageUrl", "")}
                >
                  <X className="size-3" />
                </Button>
              </div>
            )}

            {workoutSessions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {workoutSessions.slice(0, 5).map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() =>
                      form.setValue(
                        "workoutSessionId",
                        selectedSessionId === session.id
                          ? undefined
                          : session.id
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selectedSessionId === session.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    🏋️ {session.workoutDayName}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border pt-3">
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 px-2 text-muted-foreground"
                  onClick={() => {
                    const url = prompt("Cole a URL da imagem:");
                    if (url) form.setValue("imageUrl", url);
                  }}
                >
                  <ImagePlus className="size-4" />
                  <span className="text-xs">Foto</span>
                </Button>
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !form.watch("content")}
                className="h-8 px-4 text-xs font-semibold"
              >
                {isPending ? "Postando..." : "Postar"}
              </Button>
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
          </form>
        </Form>
      </div>
    </div>
  );
}
