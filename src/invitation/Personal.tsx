import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Pause, Play, Route, X } from "lucide-react";
import type { EventItem } from "@/lib/invitation";
import type { Invitation } from "./content/types";
import { blank } from "@/lib/invitation";
import { downloadCalendar } from "./lib/calendar";
import { useTour } from "./lib/useTour";
import { useWedding, WeddingContext } from "./lib/wedding";
import { Music } from "./Music";
import Reply from "./Reply";
import { ChampagneOpening, ChampagneEvents, ChampagneClosing } from "./champagne/Champagne";
import ivory from "./champagne/champagne.module.css";

type Props = {
  draft: Invitation;
  couple: string;
  family: string;
  replies: { slug: string; events: EventItem[] } | null;
};

function dateLabel(day: string, weekday = false, tamil = false) {
  if (!day) return "";
  const date = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(date.getTime())) return "";
  const lang = tamil ? "ta-IN" : "en-GB";
  const prefix = weekday
    ? date.toLocaleDateString(lang, { weekday: "long", timeZone: "UTC" }) + ", "
    : "";
  return (
    prefix +
    date.toLocaleDateString(lang, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    })
  );
}

function CalendarDownload({ draft: d, className }: { draft: Invitation; className: string }) {
  const { church, ceremonyTitle, t } = useWedding();
  function save() {
    downloadCalendar("", d.shortNames.join(" & "), [
      {
        id: d.monogram + d.start.slice(0, 10),
        title: ceremonyTitle!,
        event_date: d.start.slice(0, 10),
        start_time: d.start.slice(11, 16),
        instant: new Date(d.start),
        venue: [church.name, church.address].join(", "),
      },
    ]);
  }
  return (
    <button type="button" className={className} onClick={save}>
      <CalendarPlus size={16} />
      {t("Add to calendar", "நாட்காட்டியில் சேர்")}
    </button>
  );
}

function RouteLink({ draft: d }: { draft: Invitation }) {
  const { t } = useWedding();
  const route = new URLSearchParams({
    api: "1",
    origin: [d.ceremony.name[0], d.ceremony.address[0]].join(", "),
    destination: [d.reception.name[0], d.reception.address[0]].join(", "),
  });
  return <a href={"https://www.google.com/maps/dir/?" + route} className="btn ghost"
    target="_blank" rel="noopener noreferrer">
    <Route size={16} /> {t("Directions", "வழி")}
  </a>;
}

export default function Personal({ draft: d, couple, family, replies }: Props) {
  const [tamil, toggle] = useState(false);
  const [menu, show] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const t = (en: string, ta: string) => (tamil ? ta : en);
  const l = +tamil;
  const { playing, toggleTour } = useTour(root);
  const day = d.start.slice(0, 10);
  const ceremonyTitle = t("Holy Matrimony", "பரிசுத்த விவாகம்");
  const receptionTitle = t("Reception", "வரவேற்பு");
  const time = new Date(d.start).toLocaleTimeString("en-US", {
    hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata",
  });
  const church = {
    name: d.ceremony.name[l],
    address: d.ceremony.address[l],
    maps: d.ceremony.map,
    time,
    start: d.start,
    end: new Date(Date.parse(d.start) + 3600000).toISOString(),
  };
  const wedding = {
    t, tamil, ceremonyTitle, receptionTitle,
    placeName: d.city[l],
    partnerOne: d.shortNames[0],
    partnerTwo: d.shortNames[1],
    verse: d.verse[l],
    citation: d.citation[l],
    dateLabel: dateLabel(day, true, tamil),
    footerDate: dateLabel(day, false, tamil),
    ceremonyDate: dateLabel(day, true, tamil),
    start: d.start,
    church,
    saveDate: church,
    reception: {
      name: d.reception.name[l],
      address: d.reception.address[l],
      maps: d.reception.map,
      time: t("Following the ceremony", "திருமணத்தைத் தொடர்ந்து"),
      start: "",
      end: "",
    },
  };
  const links = [
    ["top", t("Welcome", "வரவேற்பு")],
    ["couple", t("The couple", "மணமக்கள்")],
    ["verse", t("Bible verse", "வேத வசனம்")],
    ["families", t("Our families", "குடும்பங்கள்")],
    ["celebration", t("Time & venues", "நேரம் மற்றும் இடங்கள்")],
    ...(replies ? [["rsvp", t("RSVP", "வருகை")]] : []),
    ["blessing", t("With love", "அன்புடன்")],
  ];

  useEffect(() => {
    const el = root.current!;
    const bar = el.querySelector<HTMLProgressElement>("progress")!;
    const links = Array.from(
      el.querySelectorAll<HTMLAnchorElement>("#chapters a"),
    );
    let offsets: number[] = [];
    let current = -1;
    function measure() {
      offsets = links.map(
        (a) => el.querySelector(a.hash)!.getBoundingClientRect().top + scrollY,
      );
      progress();
    }
    function progress() {
      const next = scrollY + innerHeight >= document.documentElement.scrollHeight - 1
        ? offsets.length - 1
        : offsets.reduce(
            (found, top, i) => (top <= scrollY + innerHeight * 0.35 ? i : found),
            0,
          );
      if (next !== current) {
        links[current]?.removeAttribute("aria-current");
        links[next].setAttribute("aria-current", "location");
        current = next;
      }
      bar.value =
        window.scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight);
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    window.addEventListener("scroll", progress, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", progress);
    };
  }, [replies]);

  return (
    <main className={"guest-site " + ivory.page} data-champagne data-concise ref={root} lang={tamil ? "ta" : "en"}>
      <progress
        className={ivory.progress}
        max="1"
        aria-label={t("Reading progress", "வாசிப்பு நிலை")}
      />
      {menu && (
        <div className={ivory.dismiss} aria-hidden onClick={() => show(false)} />
      )}
      <div
        className={ivory.nav}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            show(false);
            menuButton.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            show(false);
        }}
      >
        <button
          aria-label={t("Invitation menu", "அழைப்பிதழ் பட்டி")}
          ref={menuButton}
          aria-expanded={menu}
          aria-controls="chapters"
          onClick={() => show(!menu)}
        >
          <span lang="en">
            {d.shortNames[0][0]} <i>&amp;</i> {d.shortNames[1][0]}
          </span>
          {menu ? <X size={16} /> : <ChevronDown size={16} />}
        </button>
        <nav
          id="chapters"
          hidden={!menu}
          aria-label={t("Invitation sections", "அழைப்பிதழ் பகுதிகள்")}
        >
          {links.map(([id, label]) => (
            <a href={"#" + id} key={id} onClick={() => show(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          data-playing={playing}
          aria-pressed={playing}
          aria-label={
            playing
              ? t("Pause tour", "இடைநிறுத்து")
              : t("Play invitation", "அழைப்பிதழை இயக்கு")
          }
          onClick={() => {
            show(false);
            toggleTour();
          }}
        >
          {playing ? (
            <Pause fill="currentColor" size={14} />
          ) : (
            <Play fill="currentColor" size={14} />
          )}
          <span>
            {playing ? t("Pause", "நிறுத்து") : t("Play tour", "இயக்கு")}
          </span>
        </button>
        <button onClick={() => toggle(!tamil)} lang={t("ta", "en")}>
          {t("தமிழ்", "English")}
        </button>
        <Music tamil={tamil} />
      </div>
      <article aria-label="Wedding invitation" className={ivory.book}>
        <WeddingContext.Provider value={wedding}>
          <ChampagneOpening draft={d} couple={couple} family={family} />
          <ChampagneEvents
            calendar={<CalendarDownload draft={d} className="btn ghost" />}
            route={<RouteLink draft={d} />}
          />
          {replies && (
            <section className="rw-chapter" id="rsvp" data-section="rsvp">
              <Reply
                draft={{
                  ...blank(),
                  partner_one: wedding.partnerOne,
                  partner_two: wedding.partnerTwo,
                  theme: "rosewater",
                  city: wedding.placeName,
                  event_date: day,
                  venue: church.name,
                  slug: replies.slug,
                  rsvp: "",
                  events: replies.events.map(event => ({
                    ...event,
                    title: event.title === "Holy Matrimony" ? ceremonyTitle
                      : event.title === "Reception" ? receptionTitle : event.title,
                  })),
                }}
                tamil={tamil}
              />
            </section>
          )}
          <ChampagneClosing />
        </WeddingContext.Provider>
      </article>
    </main>
  );
}
