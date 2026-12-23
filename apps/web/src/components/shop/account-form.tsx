"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { accountApi, errorMessage, type AuthMode } from "@/lib/api";

const titles = {
  "sign-in": "Войти в магазин",
  "sign-up": "Создать аккаунт",
  init: "Создать администратора",
};

export function AccountForm() {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const client = useQueryClient();
  const auth = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      accountApi.authenticate(mode, { email, password }),
    onSuccess: async (profile) => {
      await client.cancelQueries({ queryKey: ["profile"] });
      client.removeQueries({ queryKey: ["products"] });
      client.setQueryData(["profile"], profile);
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    auth.mutate({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
  }

  return (
    <Card className="mm-panel mm-account">
      <h2>{titles[mode]}</h2>
      <form className="mm-form" onSubmit={submit} key={mode}>
        <Label>
          Email
          <Input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </Label>
        <Label>
          Пароль
          <Input
            name="password"
            type="password"
            autoComplete={
              mode === "sign-in" ? "current-password" : "new-password"
            }
            minLength={mode === "sign-in" ? 1 : 12}
            maxLength={128}
            required
          />
        </Label>
        {auth.isError && (
          <Alert variant="destructive">{errorMessage(auth.error)}</Alert>
        )}
        <Button type="submit" disabled={auth.isPending}>
          {auth.isPending ? "Подождите…" : titles[mode]}
        </Button>
      </form>
      <div className="mm-actions">
        {(["sign-in", "sign-up", "init"] as const)
          .filter((value) => value !== mode)
          .map((value) => (
            <Button
              type="button"
              variant="link"
              className="mm-text-button"
              key={value}
              disabled={auth.isPending}
              onClick={() => {
                auth.reset();
                setMode(value);
              }}
            >
              {titles[value]}
            </Button>
          ))}
      </div>
    </Card>
  );
}
