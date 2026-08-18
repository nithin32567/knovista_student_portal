import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, LoaderCircle, Video } from "lucide-react";
import { useLocation, useNavigate, type NavigateFunction, type NavigateOptions } from "react-router-dom";
import { useGetZoomMeetingSignatureMutation } from "../../store/api/apiSlice";

declare global { interface Window { ZoomMtg?: any } }

const version = "6.2.0";
const zoomCdn = `https://source.zoom.us/${version}`;
const zoomScripts = [
  `${zoomCdn}/lib/vendor/react.min.js`, `${zoomCdn}/lib/vendor/react-dom.min.js`,
  `${zoomCdn}/lib/vendor/redux.min.js`, `${zoomCdn}/lib/vendor/redux-thunk.min.js`,
  `${zoomCdn}/lib/vendor/lodash.min.js`, `https://source.zoom.us/zoom-meeting-${version}.min.js`,
];

const loadScript = (src: string) => new Promise<void>((resolve, reject) => {
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
  if (existing?.dataset.loaded === "true") return resolve();
  const script = existing ?? document.createElement("script");
  script.addEventListener("load", () => { script.dataset.loaded = "true"; resolve(); }, { once: true });
  script.addEventListener("error", () => reject(new Error(`Unable to load ${src}`)), { once: true });
  if (!existing) { script.src = src; document.head.appendChild(script); }
});

export default function StudentZoomMeetingPage() {
  const routerNavigate = useNavigate();
  // Returning from the Meeting SDK needs a fresh document. The SDK modifies
  // global styles and DOM outside React, which client-side navigation cannot
  // always completely restore.
  const navigate = ((to: string | number, options?: NavigateOptions) => {
    if (to === "/live-classes") {
      window.location.assign(to);
      return;
    }
    if (typeof to === "number") return routerNavigate(to);
    return routerNavigate(to, options);
  }) as NavigateFunction;
  const { state, search } = useLocation();
  const sessionKey = new URLSearchParams(search).get("session");
  const closeMeetingTab = new URLSearchParams(search).get("close") === "true";
  const storedMeeting = sessionKey ? window.sessionStorage.getItem(sessionKey) : null;
  const meeting = (state ?? (storedMeeting ? JSON.parse(storedMeeting) : null)) as { title?: string; meetingNumber?: string; password?: string } | null;
  const autoJoin = new URLSearchParams(search).get("autojoin") === "true";
  const [ready, setReady] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [signature] = useGetZoomMeetingSignatureMutation();
  const joinTimeout = useRef<number | undefined>(undefined);
  const cleanupZoomRef = useRef<() => void>(() => undefined);
  const hideZoom = () => { const root = document.getElementById("zmmtg-root"); if (root) root.style.display = "none"; };

  useEffect(() => {
    if (closeMeetingTab) window.close();
  }, [closeMeetingTab]);

  useEffect(() => {
    let active = true;
    // Set this on entry rather than on popstate: React Router may handle a
    // browser Back transition before this route's listener receives it.
    window.sessionStorage.setItem("refresh-live-classes", "true");
    const originalBodyStyle = document.body.style.cssText;
    const originalHtmlStyle = document.documentElement.style.cssText;
    const originalBodyClassName = document.body.className;
    const originalHtmlClassName = document.documentElement.className;

    // The Meeting SDK owns document-level nodes and styles. React's unmount
    // cleanup normally handles this, but browser Back can fire before the
    // route has finished unmounting, leaving the previous page unscrollable.
    const cleanupZoom = () => {
      active = false;
      window.clearTimeout(joinTimeout.current);
      try { window.ZoomMtg?.destroyClient?.(); } catch { /* SDK may not be initialized. */ }
      document.getElementById("zmmtg-root")?.remove();
      document.body.style.cssText = originalBodyStyle;
      document.documentElement.style.cssText = originalHtmlStyle;
      document.body.className = originalBodyClassName;
      document.documentElement.className = originalHtmlClassName;
    };
    cleanupZoomRef.current = cleanupZoom;
    const handleBrowserBack = () => {
      // The history transition has already begun, so the destination route
      // uses this marker to reload once after it mounts.
      window.sessionStorage.setItem("refresh-live-classes", "true");
      cleanupZoom();
    };

    const prepareZoom = async () => {
      try {
        for (const src of zoomScripts) await loadScript(src);
        if (!active || !window.ZoomMtg) return;
        window.ZoomMtg.setZoomJSLib(`${zoomCdn}/lib`, "/av");
        window.ZoomMtg.preLoadWasm();
        window.ZoomMtg.prepareWebSDK();
        // prepareWebSDK creates Zoom's full-screen root. Hide it only after
        // creation so it cannot cover this page with an empty white panel.
        hideZoom();
        if (active) {
          setReady(true);
          if (autoJoin) void join();
        }
      } catch {
        if (active) setError("Zoom could not be loaded. Please check your connection and try again.");
      }
    };
    void prepareZoom();
    window.addEventListener("pagehide", cleanupZoom);
    window.addEventListener("popstate", handleBrowserBack);
    return () => {
      window.removeEventListener("pagehide", cleanupZoom);
      window.removeEventListener("popstate", handleBrowserBack);
      cleanupZoom();
      cleanupZoomRef.current = () => undefined;
    };
  }, []);

  async function join() {
    // Zoom permits meetings with a waiting room and no passcode. Treat an
    // empty passcode as valid instead of leaving the join action unavailable.
    if (!meeting?.meetingNumber || meeting.password === undefined || !window.ZoomMtg) return;
    const fail = (message: string) => { window.clearTimeout(joinTimeout.current); hideZoom(); setJoining(false); setError(message); };
    setJoining(true); setError("");
    joinTimeout.current = window.setTimeout(() => fail("Zoom took too long to connect. Please try again."), 30000);
    try {
      const auth = await signature({ meetingNumber: String(meeting.meetingNumber), role: 0 }).unwrap();
      const root = document.getElementById("zmmtg-root");
      if (!root) return fail("Zoom could not create its meeting window. Please try again.");
      root.style.display = "block";
      window.ZoomMtg.init({
        leaveUrl: `${window.location.origin}${window.location.pathname}?close=true`,
        success: () => {
          try {
            window.ZoomMtg.join({ signature: auth.signature, meetingNumber: meeting.meetingNumber, passWord: meeting.password, userName: auth.userName || "Student", userEmail: auth.userEmail, success: () => { window.clearTimeout(joinTimeout.current); setJoining(false); }, error: (result: { reason?: string }) => fail(result?.reason || "Unable to join this class. Please try again.") });
          } catch { fail("Zoom could not join this class. Please try again."); }
        },
        error: (result: { reason?: string }) => fail(result?.reason || "Zoom could not start. Please try again."),
      });
    } catch { fail("We couldn’t authorize you for this class."); }
  }

  const openZoomSession = () => {
    if (!meeting?.meetingNumber || meeting.password === undefined) return;
    const handoffKey = `zoom-meeting-${crypto.randomUUID()}`;
    window.sessionStorage.setItem(handoffKey, JSON.stringify(meeting));
    const zoomTab = window.open(`${window.location.pathname}?session=${encodeURIComponent(handoffKey)}&autojoin=true`, "_blank");
    if (zoomTab) zoomTab.opener = null;
  };

  if (closeMeetingTab) return <div className="min-h-screen bg-gray-50 p-6"><div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm"><h1 className="text-xl font-bold">Meeting ended</h1><p className="mt-2 text-sm text-gray-500">You can close this tab.</p></div></div>;
  if (!meeting?.meetingNumber || meeting.password === undefined) return <div className="min-h-screen bg-gray-50 p-6"><div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm"><AlertCircle className="mx-auto mb-4 text-primary-600" /><h1 className="text-xl font-bold">Class details unavailable</h1><button onClick={() => navigate("/live-classes")} className="mt-6 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white">Back to Live Classes</button></div></div>;
  return <div className="min-h-screen bg-gray-50 p-6"><div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm"><button onClick={() => navigate("/live-classes")} className="mb-8 flex items-center gap-2 text-sm text-gray-500 hover:text-primary-700"><ArrowLeft className="h-4 w-4" />Back to Live Classes</button><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-700"><Video /></div><h1 className="text-2xl font-bold">{meeting.title || "Live class"}</h1><p className="mt-2 text-sm text-gray-500">Join your classroom as an attendee.</p>{error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={!ready || joining} onClick={autoJoin ? join : openZoomSession} className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-3 font-semibold text-white disabled:opacity-60">{!ready || joining ? <><LoaderCircle className="h-5 w-5 animate-spin" />{joining ? "Joining class…" : "Preparing the Zoom classroom…"}</> : "Join class"}</button></div></div>;
}
