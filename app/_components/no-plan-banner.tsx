import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NoPlanBanner() {
  return (
    <div className="mx-5 mt-5 flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/8 px-4 py-3">
      <div className="flex items-center gap-3">
        <Sparkles className="size-4 shrink-0 text-primary" />
        <p className="font-heading text-sm text-foreground">
          Você ainda não tem um plano de treino.
        </p>
      </div>
      <Button size="sm" asChild className="shrink-0">
        <Link href="/onboarding">Criar agora</Link>
      </Button>
    </div>
  );
}
