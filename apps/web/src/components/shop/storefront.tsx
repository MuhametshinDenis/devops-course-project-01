"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Empty } from "@/components/ui/empty";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Badge } from "@/components/ui/badge";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  LogOut,
  Package,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  accountApi,
  errorMessage,
  isUnauthorized,
  productsApi,
  type Product,
  type Profile,
} from "@/lib/api";
import { AccountForm } from "./account-form";
import { ProductForm } from "./product-form";

const price = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

function ProductImage({ product }: { product: Product }) {
  return (
    <div className="mm-product-image">
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 560px) 50vw, (max-width: 1000px) 33vw, 25vw"
        />
      ) : (
        <Package size={38} aria-hidden="true" />
      )}
    </div>
  );
}

function ProductDetails({
  id,
  close,
  add,
}: {
  id: string;
  close: () => void;
  add: () => void;
}) {
  const product = useQuery({
    queryKey: ["products", id],
    queryFn: ({ signal }) => productsApi.get(id, signal),
  });

  return (
    <Card className="mm-panel">
      <Button variant="link" className="mm-text-button" onClick={close}>
        <ArrowLeft size={17} /> К каталогу
      </Button>
      {product.isPending && <p role="status">Загружаем товар…</p>}
      {product.isError && (
        <Alert variant="destructive">{errorMessage(product.error)}</Alert>
      )}
      {product.data && (
        <div className="mm-details">
          <ProductImage product={product.data} />
          <div>
            <h2>{product.data.name}</h2>
            <p className="mm-description">{product.data.description}</p>
            <p className="mm-price">
              {price.format(product.data.priceMinor / 100)}
            </p>
            <Button onClick={add}>
              <ShoppingBag size={17} /> В корзину
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

function Catalog({ profile }: { profile: Profile }) {
  const admin = profile.role === "ADMIN";
  const client = useQueryClient();
  const products = useQuery({
    queryKey: ["products"],
    queryFn: ({ signal }) => productsApi.list(signal),
  });
  const [detail, setDetail] = useState<string>();
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("name");
  const [editor, setEditor] = useState<Product | "new">();
  const [deleteTarget, setDeleteTarget] = useState<Product>();
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});

  const remove = useMutation({
    mutationFn: productsApi.remove,
    onSuccess: async (_, id) => {
      client.removeQueries({ queryKey: ["products", id], exact: true });
      await client.invalidateQueries({ queryKey: ["products"] });
      setDeleteTarget(undefined);
    },
    onError: (error) => {
      if (isUnauthorized(error))
        void client.invalidateQueries({ queryKey: ["profile"] });
    },
  });
  const catalog = products.data ?? [];
  const query = search.trim().toLocaleLowerCase("ru");
  const minMinor = minPrice === "" ? 0 : Math.round(Number(minPrice) * 100);
  const maxMinor =
    maxPrice === "" ? Infinity : Math.round(Number(maxPrice) * 100);
  const visibleProducts = catalog.filter(
    (product) =>
      product.priceMinor >= minMinor &&
      product.priceMinor <= maxMinor &&
      (!query ||
        `${product.name} ${product.description}`
          .toLocaleLowerCase("ru")
          .includes(query)),
  );
  visibleProducts.sort((first, second) => {
    if (sort === "price-asc") return first.priceMinor - second.priceMinor;
    if (sort === "price-desc") return second.priceMinor - first.priceMinor;
    return first.name.localeCompare(second.name, "ru");
  });
  const hasFilters = Boolean(search || minPrice || maxPrice);

  function resetFilters() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
  }

  const cartItems = catalog.filter(({ id }) => cart[id] > 0);
  const cartTotal = cartItems.reduce(
    (total, { id, priceMinor }) => total + cart[id] * priceMinor,
    0,
  );
  const cartCount = cartItems.reduce((total, { id }) => total + cart[id], 0);

  function changeQuantity(id: string, delta: number) {
    setCart((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] ?? 0) + delta),
    }));
  }

  return (
    <section aria-label="Каталог">
      <div className="mm-catalog-top">
        <div>
          <h1>Каталог товаров</h1>
          {products.isSuccess && (
            <p className="mm-muted" role="status">
              Найдено: {visibleProducts.length}
            </p>
          )}
        </div>
        <div className="mm-actions">
          <Button
            variant="outline"
            onClick={() => setCartOpen(!cartOpen)}
            aria-expanded={cartOpen}
            aria-controls="catalog-cart"
          >
            <ShoppingBag size={18} aria-hidden="true" /> Корзина
            {cartCount > 0 && <Badge variant="secondary">{cartCount}</Badge>}
          </Button>
          {admin && (
            <Button
              onClick={() => {
                setDetail(undefined);
                setEditor("new");
              }}
            >
              <Plus size={18} aria-hidden="true" /> Добавить товар
            </Button>
          )}
        </div>
      </div>
      {cartOpen && (
        <Card
          className="mm-panel"
          id="catalog-cart"
          role="region"
          aria-label="Корзина"
        >
          <h2>Корзина</h2>
          {cartItems.length === 0 && <p>Корзина пуста.</p>}
          {cartItems.map((product) => (
            <div className="mm-cart-row" key={product.id}>
              <span>{product.name}</span>
              <div className="mm-actions">
                <Button
                  variant="outline"
                  aria-label={`Уменьшить количество: ${product.name}`}
                  onClick={() => changeQuantity(product.id, -1)}
                >
                  −
                </Button>
                <span>{cart[product.id]}</span>
                <Button
                  variant="outline"
                  aria-label={`Увеличить количество: ${product.name}`}
                  onClick={() => changeQuantity(product.id, 1)}
                >
                  +
                </Button>
              </div>
            </div>
          ))}
          {cartItems.length > 0 && (
            <p className="mm-price">Итого {price.format(cartTotal / 100)}</p>
          )}
        </Card>
      )}
      {admin && editor && (
        <ProductForm
          key={editor === "new" ? "new" : editor.id}
          product={editor === "new" ? undefined : editor}
          close={() => setEditor(undefined)}
        />
      )}
      {detail && (
        <ProductDetails
          key={detail}
          id={detail}
          close={() => setDetail(undefined)}
          add={() => changeQuantity(detail, 1)}
        />
      )}
      {admin && deleteTarget && (
        <Card
          className="mm-panel"
          role="region"
          aria-label="Подтверждение удаления"
        >
          <h2>Удалить «{deleteTarget.name}»?</h2>
          {remove.isError && (
            <Alert variant="destructive">{errorMessage(remove.error)}</Alert>
          )}
          <div className="mm-actions">
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate(deleteTarget.id)}
            >
              Удалить
            </Button>
            <Button
              variant="outline"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(undefined)}
            >
              Отмена
            </Button>
          </div>
        </Card>
      )}
      {products.isPending && <p role="status">Загружаем каталог…</p>}
      {products.isError && (
        <Card className="mm-panel">
          <Alert variant="destructive">{errorMessage(products.error)}</Alert>
          <Button
            onClick={() => {
              if (isUnauthorized(products.error))
                void client.invalidateQueries({ queryKey: ["profile"] });
              else void products.refetch();
            }}
          >
            Обновить
          </Button>
        </Card>
      )}
      {!detail && products.isSuccess && (
        <div className="mm-catalog">
          <aside className="mm-filters" aria-label="Фильтры каталога">
            <h2>
              <SlidersHorizontal size={17} aria-hidden="true" /> Фильтры
            </h2>
            <Label htmlFor="catalog-search">Поиск по товарам</Label>
            <div className="mm-search">
              <Search size={17} aria-hidden="true" />
              <Input
                id="catalog-search"
                type="search"
                placeholder="Название или описание"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <fieldset>
              <legend>Цена, ₽</legend>
              <div className="mm-range">
                <Label>
                  От
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                  />
                </Label>
                <Label>
                  До
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                  />
                </Label>
              </div>
            </fieldset>
            {hasFilters && (
              <Button
                variant="link"
                className="mm-text-button"
                onClick={resetFilters}
              >
                Сбросить фильтры
              </Button>
            )}
          </aside>

          <div className="mm-results">
            <div className="mm-result-bar">
              <Label htmlFor="catalog-sort">Сортировка</Label>
              <NativeSelect
                id="catalog-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <NativeSelectOption value="name">
                  По названию
                </NativeSelectOption>
                <NativeSelectOption value="price-asc">
                  Сначала дешевле
                </NativeSelectOption>
                <NativeSelectOption value="price-desc">
                  Сначала дороже
                </NativeSelectOption>
              </NativeSelect>
            </div>
            {visibleProducts.length === 0 && (
              <Empty className="mm-panel mm-empty">
                <Package size={28} aria-hidden="true" />
                <h2>
                  {catalog.length === 0
                    ? "В каталоге пока нет товаров"
                    : "Товары не найдены"}
                </h2>
                {catalog.length > 0 && (
                  <Button variant="outline" onClick={resetFilters}>
                    Сбросить фильтры
                  </Button>
                )}
              </Empty>
            )}
            <div className="mm-grid">
              {visibleProducts.map((product) => (
                <Card key={product.id} className="mm-card" role="article">
                  <Button
                    variant="ghost"
                    className="mm-product-link"
                    onClick={() => setDetail(product.id)}
                    aria-label={`Подробнее: ${product.name}`}
                  >
                    <ProductImage product={product} />
                  </Button>
                  <CardContent className="mm-card-content">
                    <h3>
                      <Button
                        variant="ghost"
                        className="mm-title-link"
                        onClick={() => setDetail(product.id)}
                      >
                        {product.name}
                      </Button>
                    </h3>
                    <p className="mm-card-description">{product.description}</p>
                    <div className="mm-card-bottom">
                      <p className="mm-price">
                        {price.format(product.priceMinor / 100)}
                      </p>
                      <Button
                        variant="secondary"
                        className="mm-add"
                        onClick={() => changeQuantity(product.id, 1)}
                        aria-label={`В корзину: ${product.name}`}
                      >
                        <ShoppingBag size={17} aria-hidden="true" />
                        <Plus className="size-3" aria-hidden="true" />
                      </Button>
                    </div>
                    {admin && (
                      <div className="mm-card-admin mm-actions">
                        <Button
                          variant="link"
                          className="mm-text-button"
                          onClick={() => setEditor(product)}
                        >
                          Редактировать
                        </Button>
                        <Button
                          variant="link"
                          className="mm-text-button mm-error"
                          disabled={remove.isPending}
                          onClick={() => {
                            remove.reset();
                            setDeleteTarget(product);
                          }}
                        >
                          Удалить
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function Storefront() {
  const client = useQueryClient();
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: ({ signal }) => accountApi.profile(signal),
  });
  const signOut = useMutation({
    mutationFn: accountApi.signOut,
    onSuccess: async () => {
      await client.cancelQueries({ queryKey: ["profile"] });
      client.setQueryData(["profile"], null);
      await client.cancelQueries({ queryKey: ["products"] });
      client.removeQueries({ queryKey: ["products"] });
    },
  });

  return (
    <div className="mm-shell">
      <header className="mm-header">
        <Link href="/" className="mm-brand">
          <ShoppingBag size={20} /> MiniMarket
        </Link>
        {profile.data && (
          <div className="mm-header-account">
            <span>
              <UserRound size={17} aria-hidden="true" />
              <span>
                {profile.data.email}
                {profile.data.role === "ADMIN" && <small>Администратор</small>}
              </span>
            </span>
            <Button
              variant="outline"
              disabled={signOut.isPending}
              onClick={() => signOut.mutate()}
            >
              <LogOut size={16} aria-hidden="true" /> Выйти
            </Button>
          </div>
        )}
      </header>
      <main className={profile.data ? "mm-main" : "mm-main mm-guest"}>
        {signOut.isError && (
          <Alert variant="destructive">{errorMessage(signOut.error)}</Alert>
        )}
        {profile.isPending && <p role="status">Проверяем сессию…</p>}
        {profile.isError && (
          <Card className="mm-panel">
            <Alert variant="destructive">{errorMessage(profile.error)}</Alert>
            <Button onClick={() => void profile.refetch()}>Повторить</Button>
          </Card>
        )}
        {profile.isSuccess &&
          (!profile.data ? (
            <AccountForm />
          ) : (
            <Catalog key={profile.data.id} profile={profile.data} />
          ))}
      </main>
    </div>
  );
}
