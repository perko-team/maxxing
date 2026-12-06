# Glow Lab (portfolio project)

AI face check-in: selfie -> score, radar chart, daily routine. Next.js 15 + Tailwind 4.

## Run it

1. `cd web && npm install`
2. Get a free key at https://build.nvidia.com (profile -> API keys).
3. `cp .env.example .env.local` and paste the key after `NVIDIA_API_KEY=`
4. `npm run check-key` - tests which vision models your key can use
5. `npm run dev` and open http://localhost:3000

Without a key the app shows clearly labelled demo numbers.
If check-key shows FAIL for a model, set `NVIDIA_MODEL` in `.env.local` to one that shows OK.

Photos are resized in the browser, sent to the model and never stored. Scans and tasks live in your browser's localStorage.
