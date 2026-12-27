// Lab 10, Task 5: a hand-made HS256 JWT. Anyone can read it; nobody can change it without the secret.
import { createHmac } from "node:crypto";

const SECRET = "lab-only-secret";
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
const sign = (data: string) => createHmac("sha256", SECRET).update(data).digest("base64url");

function createJwt(payload: object) {
  const body = `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}`;
  return `${body}.${sign(body)}`;
}

function verifyJwt(token: string) {
  const [header, payload, signature] = token.split(".");
  if (sign(`${header}.${payload}`) !== signature) return "rejected: bad signature";
  if (decode(payload).exp < Date.now() / 1000) return "rejected: expired";
  return "accepted";
}

const now = Math.floor(Date.now() / 1000);
const token = createJwt({ sub: 1, role: "student", exp: now + 3600 });
const [header, payload, signature] = token.split(".");
console.log("Token:", token);
console.log("Anyone can read the payload:", decode(payload));
console.log("Original token:", verifyJwt(token));
const forged = `${header}.${encode({ sub: 1, role: "admin", exp: now + 3600 })}.${signature}`;
console.log("Role changed to admin:", verifyJwt(forged));
console.log("Old token:", verifyJwt(createJwt({ sub: 1, role: "student", exp: now - 60 })));
