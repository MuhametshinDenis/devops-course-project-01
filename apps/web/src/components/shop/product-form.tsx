"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import {
  errorMessage,
  isUnauthorized,
  productsApi,
  type Product,
} from "@/lib/api";

export function ProductForm({
  product,
  close,
}: {
  product?: Product;
  close: () => void;
}) {
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (data: FormData) =>
      productsApi.save(
        {
          name: String(data.get("name")),
          description: String(data.get("description")),
          priceMinor: Number(data.get("priceMinor")),
          imageUrl: String(data.get("imageUrl")).trim() || null,
        },
        product?.id,
      ),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["products"] });
      close();
    },
    onError: (error) => {
      if (isUnauthorized(error))
        void client.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate(new FormData(event.currentTarget));
  }

  return (
    <Card className="mm-panel">
      <h2>{product ? "Редактировать товар" : "Новый товар"}</h2>
      <form className="mm-form" onSubmit={submit}>
        <Label>
          Название
          <Input
            name="name"
            defaultValue={product?.name}
            maxLength={120}
            required
          />
        </Label>
        <Label>
          Описание
          <Textarea
            name="description"
            rows={3}
            defaultValue={product?.description}
            maxLength={2000}
            required
          />
        </Label>
        <Label>
          Цена в копейках
          <Input
            name="priceMinor"
            type="number"
            min={0}
            max={2147483647}
            step={1}
            defaultValue={product?.priceMinor}
            required
          />
        </Label>
        <Label>
          Ссылка на изображение
          <Input
            name="imageUrl"
            type="url"
            defaultValue={product?.imageUrl ?? ""}
            maxLength={2048}
          />
        </Label>
        {save.isError && (
          <Alert variant="destructive">{errorMessage(save.error)}</Alert>
        )}
        <div className="mm-actions">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Сохраняем…" : "Сохранить"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={save.isPending}
          >
            Отмена
          </Button>
        </div>
      </form>
    </Card>
  );
}
