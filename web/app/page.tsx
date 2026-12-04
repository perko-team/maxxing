import { LinkButton } from "@/components/ui";
import { Radar } from "@/components/charts";

export default function Home() {
  return (
    <div className="pt-8">
      <p className="mono reveal text-xs uppercase text-accent" style={{ ["--d" as string]: "0ms" }}>
        <span className="dot-pulse">●</span> Face check-in / v1
      </p>
      <h1 className="reveal mt-3 text-[40px] font-bold leading-[44px]" style={{ ["--d" as string]: "100ms" }}>
        Scan. <span className="glow-text text-accent">Measure.</span> Level up.
      </h1>
      <p className="reveal mt-4 text-muted" style={{ ["--d" as string]: "200ms" }}>
        One selfie in, a friendly AI read on your skin and features out, then a small daily plan. Your photo is analysed and thrown away. It is never saved.
      </p>

      <div className="orb reveal mt-8 rounded-lg border border-border bg-surface p-4 shadow-card" style={{ ["--d" as string]: "300ms" }}>
        <Radar
          size={260}
          axes={[
            { label: "Symmetry", value: 78 },
            { label: "Skin", value: 64 },
            { label: "Jawline", value: 71 },
            { label: "Grooming", value: 58 },
            { label: "Harmony", value: 83 },
          ]}
        />
        <p className="mono mt-2 text-center text-xs uppercase text-muted">sample output</p>
      </div>

      <div className="reveal mt-8 flex flex-col gap-3" style={{ ["--d" as string]: "450ms" }}>
        <LinkButton href="/scan">Start a scan</LinkButton>
        <LinkButton href="/routine" variant="secondary">My routine</LinkButton>
      </div>
      <p className="mono mt-8 text-xs text-muted">Portfolio project. AI estimate, not medical advice.</p>
    </div>
  );
}
