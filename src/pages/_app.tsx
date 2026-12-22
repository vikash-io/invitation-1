import type { AppProps } from "next/app";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/cormorant-garamond/index.css";
import "@/styles/globals.css";
import "@/styles/guest.css";

export default function App({ Component, pageProps }: AppProps) {
  return <>
    <Component {...pageProps} />
    <footer className="invitation-credit">
      <a href="#top" aria-label="Back to the invitation">celebratenow <span aria-hidden="true">↗</span></a>
    </footer>
  </>;
}
