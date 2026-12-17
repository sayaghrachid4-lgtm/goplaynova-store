/* AquaNova Flow — ONE brand/config file.
   Buyer: rename the game, swap the logo, change colors, show or hide the
   publisher credit here. Nothing else needs editing for rebranding. */
window.AQUANOVA_CONFIG = {
  gameName: "AquaNova Flow",
  tagline: "Pipe Puzzle",
  publisher: "GoPlayNova",
  showPublisher: true,
  publisherLogo: "/products/aquanova-flow/assets/publisher-logo.webp", // preview/store build: GoPlayNova credit builds trust
  edition: "preview",           // "standard": small publisher credit stays. "extended": buyer may remove it fully (showPublisher:false)
  logoImage: "/products/aquanova-flow/assets/hero-480.webp",
  colors: { accent: "#ffb703", accent2: "#14b8c4", ink: "#0a1a26", panel: "#0e2a3a" },
  assetBase: "/products/aquanova-flow/assets/",
  maxLevel: 2,                  // public preview: 2 levels. Sold editions: 120 / 480
  ownerMode: false,             // owner testing build only (never in public repo)
  storageKey: "aquanova-flow-preview-v1"
};
