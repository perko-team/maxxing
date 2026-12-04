import { LinkButton } from "@/components/ui";

export default function Home() {
  return (
    <div className="pt-10">
      <h1 className="text-[40px] font-bold leading-[44px]">Check in with your face. Build a routine.</h1>
      <p className="mt-4 text-muted">
        Take one selfie, get a friendly AI read on your skin and features, then follow a small daily plan.
        Your photo is analysed and thrown away. It is never saved.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <LinkButton href="/scan">Start a scan</LinkButton>
        <LinkButton href="/routine" variant="secondary">See my routine</LinkButton>
      </div>
      <p className="mt-8 text-sm text-muted">A portfolio project. Not medical advice.</p>
    </div>
  );
}
