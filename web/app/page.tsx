import { LinkButton } from "@/components/ui";
import { Radar, ScoreDial } from "@/components/charts";

export default function Home() {
  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });
  return (
    <div className="pt-12">
      <h1 className="reveal font-display text-[44px] leading-[46px]" style={d(0)}>
        A clear read on your face, and a small plan for today
      </h1>
      <p className="reveal mt-4 max-w-[36rem] text-[17px] leading-7 text-muted" style={d(60)}>
        Take one selfie. You get an AI estimate of your skin and features, then a short daily routine. The photo is analysed and deleted, never stored.
      </p>
      <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row" style={d(120)}>
        <LinkButton href="/scan">Start a scan</LinkButton>
        <LinkButton href="/routine" variant="secondary">My routine</LinkButton>
      </div>

      <figure className="reveal mt-12 rounded-xl border border-border bg-surface p-4" style={d(180)}>
        <div className="flex items-center gap-4">
          <ScoreDial value={72} label="overall" size={120} />
          <div className="text-sm">
            <p className="text-faint">Perceived age</p>
            <p className="figure text-[28px] leading-8">26</p>
          </div>
        </div>
        <div className="mt-4">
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
        </div>
        <figcaption className="mt-2 text-center text-[13px] text-faint">Example result</figcaption>
      </figure>
      <p className="mt-8 text-[13px] text-faint">A portfolio project. An AI estimate, not medical advice.</p>
    </div>
  );
}
