export type ProductVideoSource =
  | { kind: "embed"; src: string }
  | { kind: "file"; src: string };

const hostIs = (hostname: string, domains: string[]) =>
  domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));

export function productVideoSource(value: string): ProductVideoSource | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;

  const host = url.hostname.toLowerCase();
  const youtubeHosts = ["youtube.com", "youtube-nocookie.com", "youtu.be"];
  if (hostIs(host, youtubeHosts)) {
    const id = host === "youtu.be"
      ? url.pathname.split("/").filter(Boolean)[0]
      : url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
    return id && /^[A-Za-z0-9_-]{11}$/.test(id)
      ? { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }

  if (hostIs(host, ["vimeo.com"])) {
    const id = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/|$)/)?.[1];
    return id ? { kind: "embed", src: `https://player.vimeo.com/video/${id}` } : null;
  }

  if (host === "drive.google.com") {
    const id = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] || url.searchParams.get("id");
    return id && /^[A-Za-z0-9_-]{10,200}$/.test(id)
      ? { kind: "embed", src: `https://drive.google.com/file/d/${id}/preview` }
      : null;
  }

  if (hostIs(host, ["tiktok.com"])) {
    const id = url.pathname.match(/\/video\/(\d+)/)?.[1] || url.pathname.match(/^\/embed\/v2\/(\d+)/)?.[1];
    return id ? { kind: "embed", src: `https://www.tiktok.com/embed/v2/${id}` } : null;
  }

  if (hostIs(host, ["instagram.com"])) {
    const code = url.pathname.match(/^\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/)?.[1];
    return code ? { kind: "embed", src: `https://www.instagram.com/p/${code}/embed/` } : null;
  }

  if (hostIs(host, ["facebook.com", "fb.com", "fb.watch"])) {
    return { kind: "embed", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false` };
  }

  if (/\.mp4$/i.test(url.pathname)) return { kind: "file", src: url.href };
  return null;
}
