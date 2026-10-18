import { useState, useEffect, useRef } from "react";
import { Loader, AlertCircle} from "lucide-react";
import videojs from "video.js";
import { useGetDyntubeVideoQuery, useCompleteStudentTopicMutation } from "../store/api/apiSlice";

interface VideoPlayerProps {
  videoId: string;
  title: string;
  studentTopicId?: number;
  topicStatus?: string;
  sourceUrl?: string;
  poster?: string | null;
  onVideoStart?: () => void;
  onVideoEnd?: () => void;
  onVideoComplete?: () => void | Promise<unknown>;
}

type Resolution = "Auto" | "360p" | "480p" | "720p" | "1080p";

const RESOLUTION_HEIGHT_MAP: Record<Exclude<Resolution, "Auto">, number> = {
  "360p": 360,
  "480p": 480,
  "720p": 720,
  "1080p": 1080,
};


const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  studentTopicId,
  topicStatus,
  sourceUrl,
  poster,
  onVideoStart,
  onVideoEnd,
  onVideoComplete,
}) => {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<ReturnType<typeof videojs> | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [_videoCompleted, setVideoCompleted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const videoCompletedRef = useRef(false);
  const hasStartedRef = useRef(false);

  const [selectedResolution, setSelectedResolution] = useState<Resolution>("Auto");
  const [showResolutionMenu, setShowResolutionMenu] = useState(false);
  const [availableResolutions, setAvailableResolutions] = useState<Resolution[]>(["Auto"]);

  // A DOM node that we inject into the Video.js control bar
  const resolutionPortalNodeRef = useRef<HTMLDivElement | null>(null);
  const resolutionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVideoCompleted(false);
    videoCompletedRef.current = false;
    setHasStarted(false);
    hasStartedRef.current = false;
    setVideoProgress(0);
    setSelectedResolution("Auto");
    setAvailableResolutions(["Auto"]);
  }, [videoId, studentTopicId, sourceUrl]);

  // Close resolution menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (resolutionMenuRef.current && !resolutionMenuRef.current.contains(e.target as Node)) {
        setShowResolutionMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: videoData, isLoading, error } = useGetDyntubeVideoQuery(
    { video_id: videoId },
    { skip: !videoId || !!sourceUrl }
  );

  const [completeTopic] = useCompleteStudentTopicMutation();

  const handleVideoComplete = async () => {
    if (videoCompletedRef.current || topicStatus === "completed") return;
    videoCompletedRef.current = true;
    setVideoCompleted(true);
    onVideoEnd?.();
    try {
      if (onVideoComplete) {
        await onVideoComplete();
      } else if (!sourceUrl && studentTopicId) {
        const result = await completeTopic({ student_topic_id: studentTopicId }).unwrap();
        console.log("Topic marked as completed:", result);
      }
    } catch (err) {
      console.error("Failed to mark topic as completed:", err);
      videoCompletedRef.current = false;
      setVideoCompleted(false);
    }
  };

  const applyResolution = (resolution: Resolution) => {
    const player = playerRef.current;
    if (!player) return;
    try {
      // @ts-ignore
      const tech = player.tech({ IWillNotUseThisInPlugins: true });
      // @ts-ignore
      const vhs = tech?.vhs || tech?.hls;
      if (!vhs) return;
      const representations = vhs.representations();
      if (!representations?.length) return;

      if (resolution === "Auto") {
        representations.forEach((rep: any) => rep.enabled(true));
      } else {
        const targetHeight = RESOLUTION_HEIGHT_MAP[resolution];
        const heights = representations.map((r: any) => r.height as number);
        const closest = heights.reduce((prev: number, curr: number) =>
          Math.abs(curr - targetHeight) < Math.abs(prev - targetHeight) ? curr : prev
        );
        representations.forEach((rep: any) => rep.enabled(rep.height === closest));
      }
    } catch (e) {
      console.warn("Could not set resolution:", e);
    }
  };

  const detectAvailableResolutions = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      // @ts-ignore
      const tech = player.tech({ IWillNotUseThisInPlugins: true });
      // @ts-ignore
      const vhs = tech?.vhs || tech?.hls;
      if (!vhs) return;
      const representations = vhs.representations();
      if (!representations?.length) return;

      const heights: number[] = Array.from(
        new Set<number>(representations.map((r: any) => r.height as number))
      ).sort((a, b) => b - a);

      const matched: Resolution[] = ["Auto"];
      for (const [label, h] of Object.entries(RESOLUTION_HEIGHT_MAP) as [Resolution, number][]) {
        if (heights.some((height) => Math.abs(height - h) <= 60)) matched.push(label);
      }

      const order: Resolution[] = ["Auto", "1080p", "720p", "480p", "360p"];
      matched.sort((a, b) => order.indexOf(a) - order.indexOf(b));
      setAvailableResolutions(matched);
    } catch (e) {
      console.warn("Could not detect resolutions:", e);
    }
  };

  const handleResolutionChange = (resolution: Resolution) => {
    setSelectedResolution(resolution);
    setShowResolutionMenu(false);
    applyResolution(resolution);
  };

  // ── Inject resolution button into the Video.js control bar ──────────────
  useEffect(() => {
    const player = playerRef.current;
    if (!player || availableResolutions.length <= 1) return;

    // Create the container node once
    if (!resolutionPortalNodeRef.current) {
      const node = document.createElement("div");
      node.className = "vjs-resolution-control vjs-control vjs-button";
      node.style.cssText =
        "position:relative; display:flex; align-items:center; justify-content:center;";
      resolutionPortalNodeRef.current = node;
    }

    // Find the playback-rate button in the control bar and insert right after it
    const controlBar = player.el().querySelector(".vjs-control-bar");
    if (!controlBar) return;

    const rateButton = controlBar.querySelector(".vjs-playback-rate");
    if (rateButton && rateButton.parentNode) {
      rateButton.parentNode.insertBefore(
        resolutionPortalNodeRef.current,
        rateButton.nextSibling
      );
    } else {
      // Fallback: append to the end of the control bar
      controlBar.appendChild(resolutionPortalNodeRef.current);
    }

    return () => {
      resolutionPortalNodeRef.current?.remove();
    };
  }, [playerRef.current, availableResolutions]);

  // ── Sync resolution state changes back into the portal DOM ──────────────
  // We use a second effect to update button label and menu whenever state changes.
  useEffect(() => {
    const node = resolutionPortalNodeRef.current;
    if (!node) return;

    // Re-render the inner HTML of the injected node to reflect current state
    // We manually manage the DOM here to avoid needing a second React root.
    node.innerHTML = ""; // clear

    // Gear toggle button
    const btn = document.createElement("button");
    btn.title = "Quality";
    btn.setAttribute("aria-label", "Quality selector");
    btn.className = [
      "vjs-resolution-btn",
      "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium",
      "text-white/80 hover:text-white hover:bg-white/10 transition-colors",
      showResolutionMenu ? "bg-white/15 text-white" : "",
    ].join(" ");
    btn.style.cssText =
      "display:flex;align-items:center;gap:4px;padding:4px 8px;border-radius:4px;" +
      "font-size:11px;font-weight:500;color:rgba(255,255,255,0.85);background:none;" +
      "border:none;cursor:pointer;white-space:nowrap;transition:background 150ms;";
    btn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
        stroke-linejoin="round" style="transition:transform 300ms;transform:rotate(${showResolutionMenu ? "45deg" : "0deg"})">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
      <span>${selectedResolution}</span>
    `;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setShowResolutionMenu((prev) => !prev);
    });
    node.appendChild(btn);

    // Dropdown menu (only when open)
    if (showResolutionMenu) {
      const menu = document.createElement("div");
      menu.style.cssText =
        "position:absolute;bottom:calc(100% + 6px);right:0;" +
        "background:rgba(15,15,15,0.95);backdrop-filter:blur(8px);" +
        "border:1px solid rgba(255,255,255,0.1);border-radius:8px;" +
        "overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.5);min-width:110px;z-index:100;";

      availableResolutions.forEach((res) => {
        const item = document.createElement("button");
        const isSelected = res === selectedResolution;
        item.style.cssText =
          `display:flex;align-items:center;justify-content:space-between;` +
          `width:100%;padding:7px 12px;font-size:13px;border:none;cursor:pointer;` +
          `background:${isSelected ? "rgba(255,255,255,0.12)" : "transparent"};` +
          `color:${isSelected ? "#fff" : "rgba(255,255,255,0.7)"};` +
          `font-weight:${isSelected ? "600" : "400"};transition:background 100ms;`;
        item.innerHTML =
          `<span>${res}</span>` +
          (isSelected
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
                fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round"
                stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
            : "");
        item.addEventListener("mouseenter", () => {
          item.style.background = "rgba(255,255,255,0.08)";
          item.style.color = "#fff";
        });
        item.addEventListener("mouseleave", () => {
          item.style.background = isSelected ? "rgba(255,255,255,0.12)" : "transparent";
          item.style.color = isSelected ? "#fff" : "rgba(255,255,255,0.7)";
        });
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          handleResolutionChange(res);
        });
        menu.appendChild(item);
      });

      node.appendChild(menu);
    }
  }, [showResolutionMenu, selectedResolution, availableResolutions]);

  // Initialize Video.js player
  useEffect(() => {
    if ((!sourceUrl && !videoData?.data) || !videoRef.current) return;

    const video = videoData?.data;
    const videoUrl = sourceUrl || video?.hlsUrlWeb || video?.hlsUrl || "";
    const mp4FallbackUrl = sourceUrl ? undefined : video?.mp4Url || video?.mp4Urls?.[0];
    let usingMp4Fallback = false;
    if (playerRef.current) {
      playerRef.current.dispose();
      playerRef.current = null;
      resolutionPortalNodeRef.current = null; // reset portal node on re-init
    }

    const videoEl = document.createElement("video-js");
    videoEl.classList.add("vjs-big-play-centered", "w-full", "h-full");
    // Prevent iPad Safari from moving the video into its own fullscreen player.
    // Keeping it inline lets Video.js cleanly dispose and initialise the next
    // lesson in the same page.
    videoEl.setAttribute("playsinline", "");
    videoEl.setAttribute("webkit-playsinline", "");
    videoRef.current.appendChild(videoEl);

    const player = videojs(videoEl, {
      controls: true,
      autoplay: false,
      preload: "auto",
      playsinline: true,
      fluid: true,
      poster: poster || video?.image.lgUrl,
      playbackRates: [1, 1.5, 2],
      html5: {
        // The supplied Dyntube stream is compatible with Video.js VHS. Keep
        // this enabled on Safari too: native Safari HLS rejects some stream
        // manifests/codecs with MEDIA_ERR_SRC_NOT_SUPPORTED.
        vhs: { overrideNative: true },
        nativeAudioTracks: false,
        nativeVideoTracks: false,
      },
      sources: [{
        src: videoUrl,
        type: sourceUrl
          ? (sourceUrl.includes(".m3u8") ? "application/x-mpegURL" : "video/mp4")
          : "application/x-mpegURL",
      }],
    });

    playerRef.current = player;

    player.on("loadedmetadata", detectAvailableResolutions);
    player.on("canplay", detectAvailableResolutions);

    player.on("play", () => {
      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        setHasStarted(true);
        onVideoStart?.();
      }
    });

    player.on("timeupdate", () => {
      const duration = player.duration();
      const currentTime = player.currentTime();
      if (duration && duration > 0) {
        const progress = (currentTime! / duration) * 100;
        setVideoProgress(progress);
        if (progress >= 95 && !videoCompletedRef.current && topicStatus !== "completed") {
          handleVideoComplete();
        }
      }
    });

    player.on("ended", () => handleVideoComplete());
    player.on("error", () => {
      const playerError = player.error();

      // Some HLS manifests served by the provider are rejected by iPad Safari.
      // The API also supplies an MP4 rendition, which Safari can play natively.
      if (playerError?.code === 4 && mp4FallbackUrl && !usingMp4Fallback) {
        usingMp4Fallback = true;
        console.warn("HLS was unsupported; retrying the MP4 fallback.");
        player.src({ src: mp4FallbackUrl, type: "video/mp4" });
        player.load();
        return;
      }

      console.error("Video.js player error:", playerError);
    });

    return () => {
      resolutionPortalNodeRef.current = null;
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [videoData, sourceUrl, poster]);

  if (!sourceUrl && isLoading) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <Loader size={32} className="animate-spin mx-auto mb-4 sm:w-12 sm:h-12" />
          <p className="text-sm sm:text-base">Loading video...</p>
        </div>
      </div>
    );
  }

  if (!sourceUrl && (error || !videoData?.data)) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <AlertCircle size={32} className="mx-auto mb-4 text-red-400 sm:w-12 sm:h-12" />
          <p className="text-sm sm:text-base">Failed to load video</p>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-black aspect-video">
      {hasStarted && videoProgress > 0 && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-700 z-20">
          <div
            className="h-full bg-green-500 transition-all duration-500"
            style={{ width: `${videoProgress}%` }}
          />
        </div>
      )}
      <div ref={videoRef} className="w-full h-full" data-vjs-player />
    </div>
  );
};

export default VideoPlayer;
