import { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import seal from "../assets/seal.webp";
import { useWedding } from "../lib/wedding";
import { followScroll } from "../lib/useScrollTimeline";
import { poseChapel } from "../lib/paperFold";
import { Foil, PaperChapel } from "./PaperChapel";
import s from "./champagne.module.css";
import art from "./cover.module.css";

const chapelStop = 0.56;

function ease(progress: number, start: number, end: number) {
  const p = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

// Both scrolling and the tour use the same reversible paper movements.
function pose(stage: HTMLElement, progress: number) {
  const opening = Math.min(1, progress / 0.51);
  poseChapel(stage, opening);
  const style = stage.style;
  style.setProperty("--seal", String(ease(opening, 0, 0.13)));
  style.setProperty("--flap", String(ease(opening, 0.08, 0.33)));
  style.setProperty("--release", String(ease(opening, 0.24, 0.58)));
  style.setProperty("--fold-note", String(ease(opening, 0.32, 0.49)));
  style.setProperty("--union", String(ease(progress, 0.61, 0.79)));
  style.setProperty("--reach", String(ease(progress, 0.71, 0.98)));
}

function Envelope() {
  const { partnerOne, partnerTwo } = useWedding();
  return (
    <span className={art.paper} aria-hidden>
      <span className={art.lining} />
      <span className={art.note} />
      <span className={art.pocket}><Foil /></span>
      <span className={art.flap}><span /></span>
      <span className={art.wax}>
        <img src={seal.src} alt="" draggable={false} />
        <span lang="en">{partnerOne[0]}<i>&amp;</i>{partnerTwo[0]}</span>
      </span>
    </span>
  );
}

export function Cover() {
  const { t, footerDate, start, placeName, partnerOne, partnerTwo } = useWedding();
  const cover = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const advance = useRef<HTMLAnchorElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function sync() {
      stop?.();
      if (motion.matches) {
        const close = () => {
          pose(stage.current!, 0);
          setStep(0);
        };
        close();
        // At #couple the last strip of the cover sits behind the fixed toolbar.
        // Reset once the artwork leaves view, ready for another visit.
        const observer = new IntersectionObserver(([entry]) => {
          if (entry.intersectionRatio < 0.25) close();
        }, { threshold: 0.25 });
        observer.observe(stage.current!);
        stop = () => observer.disconnect();
        return;
      }
      let current = -1;
      stop = followScroll(cover.current!, 0, (p) => {
        pose(stage.current!, p);
        const next = p < 0.51 ? 0 : p < 0.97 ? 1 : 2;
        if (current !== next) {
          current = next;
          setStep(next);
        }
      });
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  const label = step === 0
    ? t("Open invitation", "அழைப்பிதழைத் திறக்கவும்")
    : t("Continue", "தொடரவும்");

  return (
    <section
      id="top"
      ref={cover}
      className={art.opening + " opening"}
      aria-labelledby="wedding-title"
      data-chapel-stop={chapelStop}
    >
      <div className={s.cover}>
        <div className={s.title}>
          <p className={s.label}>{t("The wedding of", "திருமண அழைப்பிதழ்")}</p>
          <h1 lang="en" id="wedding-title">
            {partnerOne} <span><i>&amp;</i> {partnerTwo}</span>
          </h1>
          <div className={s.dateline}>
            <time dateTime={start}>{footerDate}</time>
            <span>{placeName}</span>
          </div>
          <a
            ref={advance}
            href="#couple"
            className={s.open + (step === 2 ? "" : " cue")}
            data-stop-at={step === 0 ? chapelStop : step === 1 ? 1 : undefined}
            onClick={(event) => {
              // With reduced motion there is no pinned section. Step through stills.
              if (step === 2 || !matchMedia("(prefers-reduced-motion: reduce)").matches) return;
              event.preventDefault();
              pose(stage.current!, step === 0 ? chapelStop : 1);
              setStep(step + 1);
            }}
          >
            {label} <ArrowDown size={17} />
          </a>
        </div>
        <div ref={stage} className={s.envelope + " " + art.stage + " rw-stationery"} data-chapel>
          <button
            type="button"
            tabIndex={-1}
            aria-label={step === 0 ? t("Open the seal", "முத்திரையைத் திறக்கவும்") : label}
            className={art.surface}
            onClick={() => advance.current?.click()}
          >
            <Envelope />
          </button>
          <div aria-live="polite">
            <div aria-hidden={step !== 1}><PaperChapel /></div>
            <div className={art.union} aria-hidden={step !== 2}>
              <div className={art.caption}>
                <svg aria-hidden width="30" height="44" viewBox="0 0 30 44" fill="none">
                  <path d="M15 0v44M0 13h30" stroke="currentColor" strokeWidth="2.3" />
                </svg>
                <p>{t("A Divine Union", "தெய்வீக இணைவு")}</p>
              </div>
              <div className={art.hands} aria-hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
