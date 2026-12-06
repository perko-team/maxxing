// Usage: node scripts/gen-vapid.mjs
// Prints a VAPID key pair for web push. Keep the private key secret.
import { generateKeyPairSync } from "node:crypto";

const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const jwk = privateKey.export({ format: "jwk" });
const b64 = (s) => s; // JWK values are already base64url
const pub = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, "base64url"), Buffer.from(jwk.y, "base64url")]).toString("base64url");
console.log("NEXT_PUBLIC_VAPID_PUBLIC_KEY=" + pub);
console.log("VAPID_PRIVATE_KEY=" + b64(jwk.d));
console.log("\nPut the public key in Vercel (and .env.local). Put both keys in Supabase function secrets.");
