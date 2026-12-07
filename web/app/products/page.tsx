"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/components/ui";
import { ProductArt } from "@/components/ProductArt";
import { examplesFor, productsFor, type Product } from "@/lib/products";
import { getProfile } from "@/lib/profile";
import { latestScan } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

const HAVE = "gl.have";
const readHave = (): string[] => {
  try { return JSON.parse(window.localStorage.getItem(HAVE) ?? "[]"); } catch { return []; }
};

// One product per screen: picture, what it is, why you need it, how to choose.
export default function Products() {
  const router = useRouter();
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Product[] | null | undefined>(undefined);
  const [plan, setPlan] = useState<string>();
  const [budget, setBudget] = useState(false);
  const [i, setI] = useState(0);
  const [have, setHave] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [pick, setPick] = useState(0);

  useEffect(() => {
    const scan = latestScan();
    const profile = getProfile();
    setPlan(profile?.planName);
    setBudget(profile?.answers.budget === "Almost nothing");
    setAnswers(profile?.answers ?? {});
    setItems(scan ? productsFor(scan.analysis.routine, profile?.answers ?? {}) : null);
    setHave(readHave());
  }, []);

  if (items === undefined) return <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-md bg-surface" aria-label={t("Loading")} />;
  if (items === null) return <EmptyState title={t("Take your first scan to see what you need.")} action={<LinkButton href="/scan">{t("Start a scan")}</LinkButton>} />;

  const p = items[i];
  const examples = examplesFor(p.art, answers);
  const ex = examples[Math.min(pick, Math.max(0, examples.length - 1))];
  const last = i === items.length - 1;
  const owned = have.includes(p.id);
  const toggleHave = () => {
    const next = owned ? have.filter((x) => x !== p.id) : [...have, p.id];
    setHave(next);
    try { window.localStorage.setItem(HAVE, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const toBuy = items.filter((x) => !have.includes(x.id)).length;

  return (
    <div className="screen-fit mx-auto flex max-w-md flex-col px-4 pb-4">
      <div className="flex items-center justify-between py-2 text-sm text-faint">
        <span>{t("What you need")}</span>
        <span className="figure" aria-live="polite">{t("{a} of {b}", { a: i + 1, b: items.length })}</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {items.map((x, k) => <div key={x.id} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-accent" : "bg-border"}`} />)}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-start gap-2 pt-3" key={p.id}>
        <div className="reveal flex gap-3">
          <div className="h-[104px] w-[104px] shrink-0 overflow-hidden rounded-md bg-white p-1">
            {ex ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/products/${ex.code}.jpg`} alt={`${ex.brand} ${ex.name}`} className="h-full w-full object-contain" />
            ) : (
              <div className="h-full w-full rounded-sm bg-surface p-2"><ProductArt kind={p.art} /></div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-faint">{t(p.need)} · {t("cost")} <span className="text-muted">{lang === "he" ? t(p.cost) : p.cost.toLowerCase()}</span></p>
            <h1 className="font-display text-[24px] leading-7">{t(p.name)}</h1>
            <p className="mt-1 line-clamp-3 text-[13px] leading-[18px] text-muted">{t(p.what)}</p>
          </div>
        </div>
        {ex ? (
          <div className="reveal" style={{ ["--d" as string]: "40ms" }}>
            <p className="text-[12px] text-faint">{t("Examples you can find")}</p>
            <div className="mt-1 flex items-center gap-2" role="radiogroup" aria-label={t("Example products")}>
              {examples.map((x, k) => (
                <button
                  key={x.code}
                  type="button"
                  role="radio"
                  aria-checked={k === pick}
                  aria-label={`${x.brand} ${x.name}`}
                  onClick={() => setPick(k)}
                  className={`h-11 w-11 overflow-hidden rounded-md bg-white p-0.5 ${k === pick ? "outline outline-2 outline-accent" : "opacity-70"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/products/${x.code}.jpg`} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
              <p className="min-w-0 flex-1 text-[13px] leading-4"><span className="text-muted">{ex.brand}</span><br />{ex.name}</p>
            </div>
          </div>
        ) : (
          <p className="reveal text-[13px] text-faint">{t("Any brand will do. Choose one you will actually use.")}</p>
        )}
        <dl className="reveal flex flex-col gap-1.5 text-[13px] leading-[18px]" style={{ ["--d" as string]: "120ms" }}>
          <div><dt className="text-faint">{t("Why you need it")}</dt><dd>{t(p.why)}</dd></div>
          <div><dt className="text-faint">{t("How to choose")}</dt><dd>{t(p.choose)}</dd></div>
          {budget && <div><dt className="text-faint">{t("Budget tip")}</dt><dd>{t(p.saveTip)}</dd></div>}
        </dl>
        <button
          type="button"
          role="checkbox"
          aria-checked={owned}
          onClick={toggleHave}
          className="reveal mt-auto flex min-h-11 items-center gap-3 rounded-md bg-surface px-3 text-start text-[15px] transition-colors duration-150 hover:bg-raised"
        >
          <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${owned ? "border-accent bg-accent" : "border-border-input"}`}>
            {owned && <span className="mb-[2px] h-1.5 w-2.5 -rotate-45 border-b-2 border-l-2 border-on-accent" aria-hidden="true" />}
          </span>
          {t("I already have this")}
        </button>
      </div>

      <p className="pb-2 text-center text-[12px] text-faint">{toBuy === 0 ? t("You have everything.") : t("{n} left to get.", { n: toBuy })} {t("Photos: Open Beauty Facts, CC BY-SA.")}</p>
      <div className="flex gap-2">
        {i > 0 && <Button variant="secondary" onClick={() => { setPick(0); setI(i - 1); }}>{t("Back")}</Button>}
        <Button className="flex-1" onClick={() => { setPick(0); if (last) router.push("/routine"); else setI(i + 1); }}>{last ? (plan ? t("Open {name}", { name: plan }) : t("Open my plan")) : t("Next")}</Button>
      </div>
    </div>
  );
}
