// Lab 12, Task 4: an "inside" service that only this computer can reach (like a private admin tool).
// Run in a second terminal and leave it running: npx tsx scripts/internal.mts
import { createServer } from "node:http";

createServer((req, res) => {
  res.setHeader("content-type", "text/html");
  res.end("<title>Internal Admin</title><p>adminKey = sk-internal-1234</p>");
}).listen(4000, "127.0.0.1", () => console.log("Internal service on http://127.0.0.1:4000"));
