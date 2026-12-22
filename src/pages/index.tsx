import { invitation as publicInvitation } from "@/lib/public-invitation";
import type { EventItem } from "@/lib/invitation";
import Head from "next/head";
import Personal from "@/invitation/Personal";
import invitation from "@/invitation/content/invitation";
import couple from "@/invitation/content/couple.webp";
import family from "@/invitation/content/family.webp";

type Props = {
  replies: { slug: string; events: EventItem[] } | null;
};

export async function getServerSideProps(): Promise<{ props: Props }> {
  const id = process.env.ELAINE_JOEL_WEDDING_ID;
  const closed = { props: { replies: null } };
  if (!id || !process.env.POCKETBASE_URL || !process.env.APP_URL) return closed;
  const result = await publicInvitation("elaine-and-joel").catch(() => null);
  if (!result || result === "ended" || result.data.id !== id) return closed;
  const { slug, sections, events } = result.data;
  const enabled = (type: string) =>
    sections.some((s) => s.enabled && s.type === type);
  if (!enabled("rsvp")) return closed;
  return {
    props: {
      replies: { slug, events: enabled("events") ? events : [] },
    },
  };
}

export default function ElaineAndJoel({ replies }: Props) {
  return (
    <>
      <Head>
        <title>Elaine with Joel · Holy Matrimony · 28 December 2026</title>
        <meta name="theme-color" content="#f8f5ef" />
        <meta name="robots" content="noindex,nofollow,noarchive" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Personal
        replies={replies}
        draft={invitation}
        couple={couple.src}
        family={family.src}
      />
    </>
  );
}
