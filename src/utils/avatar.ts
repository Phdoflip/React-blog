export type AvatarProvider = "dicebear" | "picsum";

function readProviderFromStorage(): { provider: AvatarProvider; style?: string } {
  try {
    const prov = localStorage.getItem("avatar_provider") as AvatarProvider | null;
    const style = localStorage.getItem("avatar_style") ?? undefined;
    return { provider: prov ?? "picsum", style };
  } catch {
    return { provider: "picsum" };
  }
}

export function getAvatarUrl(seed: string | number, size = 128, provider?: AvatarProvider) {
  const cfg = provider ? { provider } : readProviderFromStorage();
  const s = encodeURIComponent(String(seed));
  if (cfg.provider === "dicebear") {
    // style may be e.g. identicon, pixel-art, avataaars
    const style = cfg.style ?? "identicon";
    return `https://avatars.dicebear.com/api/${style}/${s}.svg?size=${size}`;
  }

  // Picsum seeded image (raster)
  return `https://picsum.photos/seed/${s}/${size}`;
}
