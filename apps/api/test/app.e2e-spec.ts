import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { AppModule } from "../src/app.module.js";
import { DatabaseService } from "../src/infra/database/database.service.js";

describe("Authentication (e2e)", () => {
  let app: INestApplication<Parameters<typeof request>[0]>;
  const email = `test-${randomUUID()}@example.com`;
  const password = "a long test password";

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.enableCsrfProtection();
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      try {
        await app.get(DatabaseService).user.deleteMany({ where: { email } });
      } finally {
        await app.close();
      }
    }
  });

  it("signs up, signs in and revokes the session on sign-out", async () => {
    const api = request(app.getHttpServer());
    await api.get("/me").expect(401);
    await api
      .post("/auth/sign-up")
      .send({ email, password: "short" })
      .expect(400);
    await api
      .post("/auth/sign-up")
      .set("Origin", "https://other.example")
      .send({ email, password })
      .expect(403);

    const registration = await api
      .post("/auth/sign-up")
      .send({ email: ` ${email.toUpperCase()} `, password, role: "ADMIN" })
      .expect(201);
    const user = { id: registration.body.id, email, role: "CUSTOMER" };
    expect(registration.body).toEqual(user);
    const signUpCookie = registration.get("Set-Cookie")?.[0];
    expect(signUpCookie).toMatch(/^__Host-sid=/);
    expect(signUpCookie).toContain("HttpOnly");
    expect(signUpCookie).toContain("Secure");
    const previousCookie = signUpCookie!.split(";")[0];
    await api.get("/me").set("Cookie", previousCookie).expect(200, user);

    await api.post("/auth/sign-up").send({ email, password }).expect(409);
    await api
      .post("/auth/sign-in")
      .send({ email, password: "wrong password" })
      .expect(401);

    const login = await api
      .post("/auth/sign-in")
      .set("Cookie", previousCookie)
      .send({ email, password })
      .expect(200, user);
    const cookie = login.get("Set-Cookie")![0].split(";")[0];
    await api.get("/me").set("Cookie", previousCookie).expect(401);
    await api.get("/me").set("Cookie", cookie).expect(200, user);
    await api.post("/auth/sign-out").set("Cookie", cookie).expect(204);
    await api.get("/me").set("Cookie", cookie).expect(401);
  });
});
