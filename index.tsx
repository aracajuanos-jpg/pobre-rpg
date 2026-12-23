import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Dices, ImageIcon, MessageSquareText } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { D20Mark } from "@/components/D20Mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { readRecentRooms, type RecentRoom } from "@/lib/device";
import { extractRoomId } from "@/lib/rooms";
import { createRoom } from "@/lib/rooms.functions";

const TITLE = "Mesa & Dados — chat de RPG com rolador de dados";
const DESCRIPTION =
  "Abra uma mesa, mande o link para o grupo e joguem juntos: mensagens, imagens e rolagens de dados que todos veem na hora.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: MessageSquareText, text: "Mensagens ao vivo" },
  { icon: ImageIcon, text: "Mapas e imagens" },
  { icon: Dices, text: "Dados que todos veem" },
];

function Index() {
  const navigate = useNavigate();
  const create = useServerFn(createRoom);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [recent, setRecent] = useState<RecentRoom[]>([]);

  useEffect(() => {
    setRecent(readRecentRooms());
  }, []);

  const createMutation = useMutation({
    mutationFn: create,
    onSuccess: (room) => navigate({ to: "/mesa/$roomId", params: { roomId: room.id } }),
    onError: () => toast.error("Não foi possível abrir a mesa. Tente de novo."),
  });

  const onCreate = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    createMutation.mutate({ data: { name: trimmed } });
  };

  const onJoin = (event: FormEvent) => {
    event.preventDefault();
    const roomId = extractRoomId(code);
    if (!roomId) {
      toast.error("Esse link não parece ser de uma mesa.");
      return;
    }
    void navigate({ to: "/mesa/$roomId", params: { roomId } });
  };

  return (
    <main className="min-h-screen bg-hearth px-4 py-12 sm:py-20">
      <div className="mx-auto flex max-w-xl flex-col gap-10">
        <header className="flex flex-col items-center gap-4 text-center">
          <D20Mark className="h-16 w-16 text-primary" />
          <h1 className="font-display text-4xl font-bold text-primary sm:text-5xl">
            Mesa &amp; Dados
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            Abra uma mesa, mande o link para o grupo e joguem juntos — com texto, imagens e dados
            rolados à vista de todos.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </header>

        <form
          onSubmit={onCreate}
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
        >
          <Label htmlFor="room-name" className="font-display text-lg">
            Abrir uma mesa nova
          </Label>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input
              id="room-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              placeholder="Nome da mesa (ex.: A Mina Perdida)"
            />
            <Button
              type="submit"
              disabled={!name.trim() || createMutation.isPending}
              className="bg-ember font-display text-primary-foreground shadow-ember hover:opacity-90"
            >
              {createMutation.isPending ? "Abrindo…" : "Abrir mesa"}
            </Button>
          </div>
        </form>

        <form
          onSubmit={onJoin}
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
        >
          <Label htmlFor="room-code" className="font-display text-lg">
            Entrar em uma mesa
          </Label>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input
              id="room-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Cole aqui o link que você recebeu"
            />
            <Button type="submit" variant="secondary" disabled={!code.trim()}>
              Entrar
            </Button>
          </div>
        </form>

        {recent.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="font-display text-lg">Mesas abertas neste aparelho</h2>
            <ul className="flex flex-col gap-2">
              {recent.map((room) => (
                <li key={room.id}>
                  <Link
                    to="/mesa/$roomId"
                    params={{ roomId: room.id }}
                    className="block truncate rounded-md border border-border bg-card px-4 py-3 transition-colors hover:border-primary"
                  >
                    {room.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
