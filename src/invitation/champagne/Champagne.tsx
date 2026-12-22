import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { Invitation } from "@/invitation/content/types";
import { useWedding } from "../lib/wedding";
import { ClosingActions } from "../components/ClosingScene";
import Countdown from "../components/Countdown";
import { Cover } from "./Cover";
import sunset from "./sunset.webp";
import mobile from "./sunset-mobile.webp";
import s from "./champagne.module.css";

function InvitationText({ draft }: { draft: Invitation }) {
  const { t, tamil, ceremonyTitle } = useWedding();
  const lang = Number(tamil);
  return (
    <div id="vows" className={s.letter} data-section="story">
      <h2 id="couple-title" className={s.label}>{ceremonyTitle}</h2>
      <p className={s.hosts}>{draft.hosts[lang]}</p>
      <p className={s.request}>{draft.invitation[lang]}</p>
      <div className={s.names}>
        {draft.fullNames.map((name, i) => (
          <div key={name[0]}>
            {i === 1 && <em>{t("with", "உடன்")}</em>}
            <h3>{name[lang]}</h3>
            <span lang="en">{draft.degrees[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FamilyNames({ draft }: { draft: Invitation }) {
  const { t, tamil, partnerOne, partnerTwo } = useWedding();
  return (
    <div className={s.relatives}>
      <h2 id="family-title">{t("Our families", "எங்கள் குடும்பங்கள்")}</h2>
      {draft.families.map((groups, i) => (
        <div className={s.family} key={i}>
          <h3 lang="en">{i ? partnerTwo : partnerOne}</h3>
          <dl>
            {groups.map(({ role, names }) => (
              <div key={role[0]}>
                <dt>{role[Number(tamil)]}</dt>
                {names.map((name) => <dd key={name} lang="en">{name}</dd>)}
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

// One viewer for both prints. The photographs are shown at their full aspect
// ratios here, including any parts outside the on-page crop.
export function ChampagneOpening({
  draft, couple, family,
}: {
  draft: Invitation;
  couple: string;
  family: string;
}) {
  const { t, partnerOne, partnerTwo, verse, citation } = useWedding();
  const photos = [
    { src: couple, label: partnerOne + " & " + partnerTwo },
    { src: family, label: t("Family portrait", "குடும்பப் படம்") },
  ];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const count = photos.length;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing, count]);
  const viewer = useRef<HTMLDialogElement>(null);
  const touch = useRef<React.Touch | null>(null);
  function move(by: number) {
    setPlaying(false);
    setIndex((i) => (i + by + photos.length) % photos.length);
  }
  function swipe(e: TouchEvent) {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.clientX;
    const dy = e.changedTouches[0].clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.3)) move(dx < 0 ? 1 : -1);
  }
  function print(i: number) {
    return (
      <button
        type="button"
        className={s.print}
        aria-haspopup="dialog"
        aria-label={t("View album", "புகைப்படங்களைக் காண்க") + " · " + photos[i].label}
        onClick={() => {
          setIndex(i);
          viewer.current?.showModal();
        }}
      >
        <img src={photos[i].src} alt={photos[i].label} loading="lazy" />
        <span><Expand size={15} /> {t("View album", "புகைப்படங்களைக் காண்க")}</span>
      </button>
    );
  }
  return (
    <div data-section="hero">
      <Cover />
      <section id="couple" className={s.couple} aria-labelledby="couple-title">
        {print(0)}
        <InvitationText draft={draft} />
      </section>
      <section id="sunset" className={s.verse} aria-label={t("Bible verse", "வேத வசனம்")}>
        <picture>
          <source media="(max-width: 760px), (max-aspect-ratio: 4/5)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
          <img
            src={sunset.src}
            width={sunset.width}
            height={sunset.height}
            loading="lazy"
            alt={t("A bride and groom at sunset, her veil flowing towards the sea", "கடற்கரையில் மாலை நேரத்தில் மணமக்கள்")}
          />
        </picture>
        <blockquote id="verse">
          <p>{verse}</p>
          <cite className={s.label}>{citation}</cite>
        </blockquote>
      </section>
      <section id="families" className={s.families} aria-labelledby="family-title">
        <FamilyNames draft={draft} />
        <div id="album" data-section="gallery">{print(1)}</div>
      </section>
      <dialog
        ref={viewer}
        onClose={() => setPlaying(false)}
        className={s.viewer}
        aria-label={t("Our photographs", "எங்கள் புகைப்படங்கள்")}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <button className={s.close} aria-label={t("Close", "மூடு")} onClick={() => viewer.current?.close()}>
          <X />
        </button>
        <button
          className={s.slideshow}
          aria-label={playing ? t("Pause slideshow", "படங்களை நிறுத்து") : t("Play slideshow", "படங்களை இயக்கு")}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <img
          src={photos[index].src}
          alt={photos[index].label}
          style={{ touchAction: "pan-y pinch-zoom" }}
          onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
          onTouchEnd={swipe}
          onTouchCancel={() => { touch.current = null; }}
        />
        <div>
          <button aria-label={t("Previous photo", "முந்தைய படம்")} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <p aria-live={playing ? "off" : "polite"}>
            {photos[index].label}
            <small>{index + 1} / {photos.length}</small>
          </p>
          <button aria-label={t("Next photo", "அடுத்த படம்")} onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </dialog>
    </div>
  );
}

export function ChampagneEvents({ calendar, route }: { calendar: ReactNode; route: ReactNode }) {
  const { t, church, reception, ceremonyDate, ceremonyTitle, receptionTitle } = useWedding();
  return (
    <section id="celebration" data-section="events" className={s.events} aria-labelledby="events-title">
      <p className={s.label}>{t("Time & venues", "நேரம் மற்றும் இடங்கள்")}</p>
      <h2 id="events-title">{ceremonyDate.replace(/(\d+) /, "$1\u00a0")}</h2>
      <Countdown />
      <div className={s.places}>
        {[church, reception].map((place, i) => (
          <div key={i} id={i ? "reception" : "ceremony"}>
            <h3>{i ? receptionTitle : ceremonyTitle}</h3>
            <p>{place.time}{!i && " IST"}</p>
            <h4>{place.name}</h4>
            <address>{place.address}</address>
            <a
              href={place.maps}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("Open in Maps", "வரைபடம்") + " · " + place.name}
            >
              {t("Open in Maps", "வரைபடம்")} <ArrowUpRight size={16} />
            </a>
          </div>
        ))}
      </div>
      <div className={s.actions}>{calendar}{route}</div>
    </section>
  );
}

export function ChampagneClosing() {
  const { t, partnerOne, partnerTwo } = useWedding();
  return (
    <footer id="blessing" className={s.closing}>
      <p className={s.label}>{t("With love and gratitude", "அன்புடனும் நன்றியுடனும்")}</p>
      <h2 lang="en">{partnerOne} <i>&amp;</i> {partnerTwo}</h2>
      <div className={s.actions}><ClosingActions preview /></div>
      <a href="#top">{t("Back to top", "மேலே செல்ல")} <ArrowUp size={15} /></a>
    </footer>
  );
}
