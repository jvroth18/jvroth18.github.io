// Send fixed event names only. Keep previews and opt-outs out of the counts.
window.track = (() => {
  // Enable only after the owner controls the destination.
  const account = "";
  if (!account || location.hostname !== "jvroth18.github.io" || window.top !== window ||
      navigator.globalPrivacyControl || navigator.doNotTrack === "1" || navigator.webdriver)
    return () => {};

  // GoatCounter /count accepts the same fields for beacons and image requests.
  // Never forward query parameters, form contents or external referrer paths.
  const send = (event) => {
    const path = location.pathname.replace(/index\.html$/, "");
    const params = new URLSearchParams({
      p: event || path,
      t: event || document.title,
      rnd: Math.random().toString(36).slice(2, 8),
    });
    if (event) params.set("e", "true");
    if (document.referrer) {
      try { params.set("r", new URL(document.referrer).origin); } catch { /* no source */ }
    }
    const url = "https://" + account + ".goatcounter.com/count?" + params;
    if (!navigator.sendBeacon?.(url)) new Image().src = url;
  };
  const view = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", view);
    send();
  };
  document.addEventListener("visibilitychange", view);
  view();
  return send;
})();

document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href]");
  if (!link || e.defaultPrevented || link.dataset.open) return;
  const destinations = {
    "github.com": "github", "www.linkedin.com": "linkedin", "x.com": "x",
    "gettalky.ai": "talky", "www.gettalky.ai": "talky"
  };
  const destination = link.protocol === "mailto:" ? "email" : destinations[link.hostname];
  if (destination) window.track("out-" + destination);
});

const audioEdition = document.getElementById("radio-audio");
if (audioEdition) {
  audioEdition.addEventListener("playing", () => window.track("audio-play"), { once:true });
  audioEdition.addEventListener("ended", () => window.track("audio-finish"), { once:true });
  const end = document.querySelector(".endmark");
  if (end && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      window.track("essay-end-visible");
      observer.disconnect();
    });
    observer.observe(end);
  }
}
