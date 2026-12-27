// Lab 10, Task 2: the same password gives two different hashes (different salts).
import { hashPassword, verifyPassword } from "../lib/password";

const first = hashPassword("sunshine2026");
const second = hashPassword("sunshine2026");
console.log("Hash 1:", first.slice(0, 60) + "...");
console.log("Hash 2:", second.slice(0, 60) + "...");
console.log("Same text?    ", first === second);
console.log("Right password:", verifyPassword("sunshine2026", first));
console.log("Wrong password:", verifyPassword("sunshine2027", first));
