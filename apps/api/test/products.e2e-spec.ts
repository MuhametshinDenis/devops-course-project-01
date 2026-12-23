import { randomUUID } from "node:crypto";
import { PasswordHasher } from "@nestjs/authentication";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module.js";
import { DatabaseService } from "../src/infra/database/database.service.js";

describe("Products (e2e)", () => {
  let app: INestApplication<Parameters<typeof request>[0]>;
  const email = `products-${randomUUID()}@example.com`;
  const name = `Mug ${randomUUID()}`;
  const password = "a local test password";
  const product = { name, description: "A 350 ml mug", priceMinor: 129900 };

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = module.createNestApplication();
    app.enableCsrfProtection();
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      const database = app.get(DatabaseService);
      try {
        await database.product.deleteMany({ where: { name } });
        await database.user.deleteMany({ where: { email } });
      } finally {
        await app.close();
      }
    }
  });

  it("requires a session to read products and administrator access to change them", async () => {
    const api = request(app.getHttpServer());
    await api.get("/products").expect(401);
    await api.post("/products").send(product).expect(401);

    const registration = await api
      .post("/auth/sign-up")
      .send({ email, password })
      .expect(201);
    const cookie = registration.get("Set-Cookie")![0].split(";")[0];
    await api.get("/products").set("Cookie", cookie).expect(200);
    await api.post("/products").set("Cookie", cookie).send(product).expect(403);

    await app
      .get(DatabaseService)
      .user.update({ where: { email }, data: { role: "ADMIN" } });
    await api
      .post("/products")
      .set("Cookie", cookie)
      .send({ ...product, priceMinor: -1 })
      .expect(400);
    const created = await api
      .post("/products")
      .set("Cookie", cookie)
      .send({ ...product, imageUrl: "https://example.com/mug.png" })
      .expect(201);
    const { id } = created.body;
    const url = `/products/${id}`;

    await api.get(url).expect(401);
    const list = await api.get("/products").set("Cookie", cookie).expect(200);
    expect(list.body).toContainEqual(created.body);
    await api.get(url).set("Cookie", cookie).expect(200, created.body);

    await api.patch(url).set("Cookie", cookie).send({ name: null }).expect(400);
    await api
      .patch(url)
      .set("Cookie", cookie)
      .send({ priceMinor: 119900, imageUrl: null })
      .expect(200, { ...product, id, priceMinor: 119900, imageUrl: null });
    await api.delete(url).expect(401);
    const database = app.get(DatabaseService);
    await database.user.update({
      where: { email },
      data: { role: "CUSTOMER" },
    });
    await api.get(url).set("Cookie", cookie).expect(200);
    await api
      .patch(url)
      .set("Cookie", cookie)
      .send({ priceMinor: 0 })
      .expect(403);
    await api.delete(url).set("Cookie", cookie).expect(403);
    await database.user.update({ where: { email }, data: { role: "ADMIN" } });
    await api.delete(url).set("Cookie", cookie).expect(204);
    await api.get(url).set("Cookie", cookie).expect(404);
    await api
      .patch(url)
      .set("Cookie", cookie)
      .send({ priceMinor: 0 })
      .expect(404);
    await api.delete(url).set("Cookie", cookie).expect(404);
  });
});
