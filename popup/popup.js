const STATUS_DEFAULT = "Click an icon to copy it.";
const STATUS_LOADING = "Loading icons…";
const COPY_BADGE_TIMEOUT = 1200;
const STATUS_RESET_TIMEOUT = 2000;
const PNG_EXPORT_SIZE = 256;
// Sentinel for "leave each icon in its own designed hue". It flows through
// currentColor like any colour, but recolorSvgSource passes the source
// through untouched.
const ORIGINAL_COLOR = "original";
const DEFAULT_ICON_COLOR = ORIGINAL_COLOR;

// Named so a swatch announces "Use Blue as icon color" rather than reading a
// hex string out one character at a time.
const ICON_COLOR_PALETTE = [
  { value: ORIGINAL_COLOR, name: "Original" },
  { value: "#000000", name: "Black" },
  { value: "#3b82f6", name: "Blue" },
  { value: "#8b5cf6", name: "Violet" },
  { value: "#10b981", name: "Emerald" },
  { value: "#f59e0b", name: "Amber" },
  { value: "#ef4444", name: "Red" },
  { value: "#0f766e", name: "Teal" },
  { value: "#ec4899", name: "Pink" },
  { value: "#6b7280", name: "Gray" },
];

let currentColor = DEFAULT_ICON_COLOR;
let currentQuery = "";
let badgeTimer = null;
let statusResetTimer = null;
let lastCopiedButton = null;
let pendingColorFrame = null;
// Rendered tiles in DOM order. Keeping the list means arrow-key navigation
// never has to re-query the document.
let renderedTiles = [];

const iconSections = [
  {
    title: "Software",
    icons: [
      { label: "Database", src: "../images/software/Database icon.svg" },
      { label: "Cloud", src: "../images/software/Cloud icon.svg" },
      { label: "CDN", src: "../images/software/CDN icon.svg" },
      { label: "Container", src: "../images/software/Container icon.svg" },
      {
        label: "Load Balancer",
        src: "../images/software/Load Balancer icon.svg",
      },
      { label: "Server", src: "../images/software/Server icon.svg" },
      {
        label: "Storage Bucket",
        src: "../images/software/Storage Bucket icon.svg",
      },
      { label: "AI Model", src: "../images/software/AI Model icon.svg" },
      { label: "Alert", src: "../images/software/Alert icon.svg" },
      { label: "Analytics", src: "../images/software/Analytics icon.svg" },
      { label: "API Gateway", src: "../images/software/API Gateway icon.svg" },
      {
        label: "Auth Service",
        src: "../images/software/Auth Service icon.svg",
      },
      { label: "Cache", src: "../images/software/Cache icon.svg" },
      { label: "DNS", src: "../images/software/DNS icon.svg" },
      {
        label: "Email Service",
        src: "../images/software/Email Service icon.svg",
      },
      { label: "Firewall", src: "../images/software/Firewall icon.svg" },
      { label: "Function", src: "../images/software/Function icon.svg" },
      { label: "Git Repo", src: "../images/software/Git Repo icon.svg" },
      { label: "Kubernetes", src: "../images/software/Kubernetes icon.svg" },
      { label: "Logging", src: "../images/software/Logging icon.svg" },
      {
        label: "Message Queue",
        src: "../images/software/Message Queue icon.svg",
      },
      {
        label: "Microservice",
        src: "../images/software/Microservice icon.svg",
      },
      { label: "Monitoring", src: "../images/software/Monitoring icon.svg" },
      {
        label: "Notification",
        src: "../images/software/Notification icon.svg",
      },
      { label: "Payment", src: "../images/software/Payment icon.svg" },
      { label: "Scheduler", src: "../images/software/Scheduler icon.svg" },
      { label: "Search", src: "../images/software/Search icon.svg" },
      {
        label: "Service Mesh",
        src: "../images/software/Service Mesh icon.svg",
      },
      { label: "User Group", src: "../images/software/User Group icon.svg" },
      { label: "User", src: "../images/software/User icon.svg" },
      { label: "VPN", src: "../images/software/VPN icon.svg" },
      { label: "Web App", src: "../images/software/Web App icon.svg" },
    ],
  },
  {
    title: "Hardware",
    icons: [
      {
        label: "Access Point",
        src: "../images/hardware/Access Point icon.svg",
      },
      {
        label: "Bluetooth Device",
        src: "../images/hardware/Bluetooth Device icon.svg",
      },
      { label: "Camera", src: "../images/hardware/Camera icon.svg" },
      { label: "CPU", src: "../images/hardware/CPU icon.svg" },
      { label: "Desktop PC", src: "../images/hardware/Desktop PC icon.svg" },
      { label: "Drone", src: "../images/hardware/Drone icon.svg" },
      {
        label: "Ethernet Cable",
        src: "../images/hardware/Ethernet Cable icon.svg",
      },
      { label: "GPS Module", src: "../images/hardware/GPS Module icon.svg" },
      { label: "GPU", src: "../images/hardware/GPU icon.svg" },
      { label: "Hard Drive", src: "../images/hardware/Hard Drive icon.svg" },
      { label: "IoT Sensor", src: "../images/hardware/IoT Sensor icon.svg" },
      { label: "Keyboard", src: "../images/hardware/Keyboard icon.svg" },
      { label: "Laptop", src: "../images/hardware/Laptop icon.svg" },
      { label: "Modem", src: "../images/hardware/Modem icon.svg" },
      { label: "Monitor", src: "../images/hardware/Monitor icon.svg" },
      { label: "Mouse", src: "../images/hardware/Mouse icon.svg" },
      { label: "NAS", src: "../images/hardware/NAS icon.svg" },
      {
        label: "Network Switch",
        src: "../images/hardware/Network Switch icon.svg",
      },
      {
        label: "Power Supply",
        src: "../images/hardware/Power Supply icon.svg",
      },
      { label: "Printer", src: "../images/hardware/Printer icon.svg" },
      { label: "RAM", src: "../images/hardware/RAM icon.svg" },
      {
        label: "Raspberry Pi",
        src: "../images/hardware/Raspberry Pi icon.svg",
      },
      { label: "Router", src: "../images/hardware/Router icon.svg" },
      { label: "Server Rack", src: "../images/hardware/Server Rack icon.svg" },
      { label: "Smartphone", src: "../images/hardware/Smartphone icon.svg" },
      { label: "Smartwatch", src: "../images/hardware/Smartwatch icon.svg" },
      { label: "SSD", src: "../images/hardware/SSD icon.svg" },
      { label: "Tablet", src: "../images/hardware/Tablet icon.svg" },
      { label: "USB Stick", src: "../images/hardware/USB Stick icon.svg" },
      { label: "Webcam", src: "../images/hardware/Webcam icon.svg" },
    ],
  },
];

// Names people actually type that the labels do not contain. Two-word labels
// get their acronym for free (see acronymOf), so only idiomatic names and
// product names belong here. Keys must match a label exactly;
// scripts/check-icons.mjs enforces that.
const ICON_ALIASES = {
  // software
  "AI Model": ["ml", "llm", "inference", "model"],
  "API Gateway": ["gateway", "rest", "graphql"],
  Alert: ["alarm", "pager", "incident"],
  Analytics: ["bi", "reporting", "metrics"],
  "Auth Service": ["authentication", "oauth", "sso", "login", "identity"],
  Cache: ["redis", "memcached", "memcache"],
  CDN: ["edge", "cloudfront", "content delivery"],
  Cloud: ["aws", "azure", "gcp"],
  Container: ["docker", "image", "pod"],
  Database: ["db", "sql", "postgres", "mysql", "rdbms"],
  DNS: ["domain", "nameserver", "route53"],
  "Email Service": ["smtp", "mail", "sendgrid"],
  Firewall: ["waf", "security group", "acl"],
  Function: ["lambda", "serverless", "faas"],
  "Git Repo": ["github", "gitlab", "vcs", "version control", "scm"],
  Kubernetes: ["k8s", "orchestration", "kube"],
  "Load Balancer": ["alb", "nlb", "nginx", "reverse proxy", "haproxy"],
  Logging: ["logs", "elk", "syslog"],
  "Message Queue": ["kafka", "rabbitmq", "pubsub", "broker", "sqs", "queue"],
  Microservice: ["service"],
  Monitoring: ["prometheus", "observability", "grafana", "apm"],
  Notification: ["push", "webhook", "sns"],
  Payment: ["stripe", "billing", "checkout"],
  Scheduler: ["cron", "job", "batch"],
  Search: ["elasticsearch", "opensearch", "index", "solr"],
  Server: ["vm", "instance", "ec2", "host"],
  "Service Mesh": ["istio", "envoy", "linkerd", "sidecar"],
  "Storage Bucket": ["s3", "blob", "object storage", "gcs"],
  User: ["person", "actor", "client"],
  "User Group": ["team", "role", "tenant"],
  VPN: ["tunnel", "ipsec", "wireguard"],
  "Web App": ["frontend", "spa", "website", "browser"],

  // hardware
  "Access Point": ["wifi", "wireless", "wlan"],
  "Bluetooth Device": ["ble"],
  Camera: ["cctv", "surveillance"],
  CPU: ["processor", "chip", "soc"],
  "Desktop PC": ["computer", "workstation", "tower"],
  Drone: ["uav", "quadcopter"],
  "Ethernet Cable": ["rj45", "lan cable", "patch cable"],
  "GPS Module": ["gps", "geolocation", "gnss"],
  GPU: ["graphics card", "video card", "accelerator"],
  "Hard Drive": ["hdd", "disk", "spinning disk"],
  "IoT Sensor": ["sensor", "telemetry", "probe"],
  Keyboard: ["keypad"],
  Laptop: ["notebook", "macbook"],
  Modem: ["dsl", "broadband"],
  Monitor: ["display", "screen"],
  Mouse: ["trackpad", "pointer"],
  NAS: ["network storage", "file server"],
  "Network Switch": ["switch", "managed switch"],
  "Power Supply": ["psu", "power unit"],
  Printer: ["scanner", "mfp"],
  RAM: ["memory", "dimm", "dram"],
  "Raspberry Pi": ["rpi", "sbc", "single board"],
  Router: ["gateway", "home router"],
  "Server Rack": ["rack", "datacenter", "cabinet"],
  Smartphone: ["phone", "mobile", "iphone", "android"],
  Smartwatch: ["wearable", "watch"],
  SSD: ["nvme", "flash", "solid state"],
  Tablet: ["ipad", "slate"],
  "USB Stick": ["thumb drive", "flash drive", "usb drive"],
  Webcam: ["web camera", "video call"],
};

const GRID_COLUMNS_FALLBACK = 4;

// --grid-columns is declared on :root in popup.css, so the stylesheet stays
// the single source of truth for the grid's shape.
function gridColumns() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    "--grid-columns",
  );
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : GRID_COLUMNS_FALLBACK;
}

function focusTileAt(index) {
  if (renderedTiles.length === 0) {
    return;
  }

  const clamped = Math.max(0, Math.min(index, renderedTiles.length - 1));
  renderedTiles[clamped].focus();
}

// Arrow keys walk the flattened tile list, so moving down from the last row of
// Software continues into Hardware rather than dead-ending.
function handleGridKeydown(event) {
  const index = renderedTiles.indexOf(event.target);
  if (index < 0) {
    return;
  }

  const columns = gridColumns();
  const destinations = {
    ArrowRight: index + 1,
    ArrowLeft: index - 1,
    ArrowDown: index + columns,
    ArrowUp: index - columns,
    Home: 0,
    End: renderedTiles.length - 1,
  };

  const next = destinations[event.key];
  if (next === undefined) {
    return;
  }

  event.preventDefault();

  // Up from the top row goes back to the search box.
  if (event.key === "ArrowUp" && next < 0) {
    const searchInput = document.getElementById("icon-search");
    if (searchInput) {
      searchInput.focus();
    }
    return;
  }

  focusTileAt(next);
}

function handleSearchKeydown(event) {
  if (event.key === "ArrowDown" && renderedTiles.length > 0) {
    event.preventDefault();
    focusTileAt(0);
    return;
  }

  // Escape clears a query; with the box already empty it is left alone so the
  // keypress still closes the popup, as it would anywhere else.
  if (event.key === "Escape" && event.target.value !== "") {
    event.preventDefault();
    event.stopPropagation();
    event.target.value = "";
    currentQuery = "";
    showStatus(STATUS_DEFAULT);
    renderIconSections();
  }
}

function renderIconTotal() {
  const total = document.getElementById("icon-total");
  if (!total) {
    return;
  }

  const count = iconSections.reduce(
    (sum, section) => sum + section.icons.length,
    0,
  );
  total.textContent = `${count} icons`;
}

function showStatus(message, isError = false) {
  const status = document.getElementById("copy-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

// "Load Balancer" -> "lb". Single-word labels have no useful acronym.
function acronymOf(label) {
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return null;
  }

  return words.map((word) => word[0]).join("").toLowerCase();
}

const searchTermsCache = new Map();

// Everything a plain-text query can match for one icon: its label, its
// acronym, and any curated aliases.
function searchTermsFor(icon) {
  let terms = searchTermsCache.get(icon.label);
  if (terms === undefined) {
    const acronym = acronymOf(icon.label);
    terms = [
      icon.label.toLowerCase(),
      ...(acronym ? [acronym] : []),
      ...(ICON_ALIASES[icon.label] ?? []).map((alias) => alias.toLowerCase()),
    ];
    searchTermsCache.set(icon.label, terms);
  }

  return terms;
}

function isRegexLiteral(query) {
  return query.startsWith("/") && query.lastIndexOf("/") > 0;
}

function compileRegexLiteral(query) {
  const lastSlash = query.lastIndexOf("/");

  try {
    return new RegExp(query.slice(1, lastSlash), query.slice(lastSlash + 1) || "i");
  } catch (error) {
    return null;
  }
}

// Returns a predicate, or null for "match everything", or false for a regex
// that would not compile.
function createMatcher(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    return null;
  }

  if (isRegexLiteral(trimmed)) {
    const regex = compileRegexLiteral(trimmed);
    if (regex === null) {
      return false;
    }

    // A regex is a precision tool, so it is matched against labels only.
    // Letting /^s/ also hit aliases would make such patterns unpredictable.
    return (icon) => regex.test(icon.label);
  }

  const needle = trimmed.toLowerCase();
  return (icon) => searchTermsFor(icon).some((term) => term.includes(needle));
}

// Pure: reports what matched and whether the query was a broken regex, and
// leaves the messaging to its caller. It used to call showStatus() itself,
// which meant an unrelated colour change overwrote the status line.
function filterIconSections(query) {
  const matcher = createMatcher(query);
  if (matcher === null) {
    return { sections: iconSections, invalidRegex: false };
  }

  if (matcher === false) {
    return { sections: [], invalidRegex: true };
  }

  const sections = iconSections
    .map((section) => ({
      ...section,
      icons: section.icons.filter(matcher),
    }))
    .filter((section) => section.icons.length > 0);

  return { sections, invalidRegex: false };
}

function flashCopied(button) {
  clearTimeout(badgeTimer);
  clearTimeout(statusResetTimer);

  if (lastCopiedButton && lastCopiedButton !== button) {
    lastCopiedButton.classList.remove("copied");
  }

  lastCopiedButton = button;
  button.classList.add("copied");

  badgeTimer = setTimeout(() => {
    button.classList.remove("copied");
    lastCopiedButton = null;
  }, COPY_BADGE_TIMEOUT);

  statusResetTimer = setTimeout(
    () => showStatus(STATUS_DEFAULT),
    STATUS_RESET_TIMEOUT,
  );
}

// Chrome's async clipboard rejects "image/svg+xml" on write, so each icon goes
// out as a rasterized PNG (for Slides/Docs/Figma) alongside its SVG source as
// plain text (for draw.io/Excalidraw/editors).
async function copyIconImage(button) {
  const src = button.dataset.src;
  if (!src) return;

  try {
    const svgSource = recolorSvgSource(await loadSvgSource(src), currentColor);
    const pngBlob = await svgSourceToPngBlob(svgSource, PNG_EXPORT_SIZE);

    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": pngBlob,
        "text/plain": new Blob([svgSource], { type: "text/plain" }),
      }),
    ]);

    showStatus("Copied as PNG + SVG.");
    flashCopied(button);
  } catch (error) {
    showStatus("Copy failed. Try again.", true);
  }
}

const svgSourceCache = new Map();
const svgSourceText = new Map();
const recoloredUriCache = new Map();
let recoloredUriColor = null;

// Every icon is rebuilt on each render (keystroke, color change), so the raw
// source is fetched once per file and reused.
async function loadSvgSource(src) {
  if (!svgSourceCache.has(src)) {
    svgSourceCache.set(
      src,
      fetch(src)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Unable to load icon SVG: ${src}`);
          }
          return response.text();
        })
        .then((svgText) => {
          svgSourceText.set(src, svgText);
          return svgText;
        }),
    );
  }

  try {
    return await svgSourceCache.get(src);
  } catch (error) {
    svgSourceCache.delete(src);
    throw error;
  }
}

// The icon set is stroke-only (every file is fill="none"), so recoloring the
// stroke attributes is sufficient.
function recolorSvgSource(svgText, color) {
  if (color === ORIGINAL_COLOR) {
    return svgText;
  }

  return svgText.replace(
    /stroke=(['"])(.*?)\1/gi,
    (_match, quote) => `stroke=${quote}${color}${quote}`,
  );
}

// Drawing a 48px SVG onto a larger canvas can scale the rasterized bitmap
// rather than the vector, so the root width/height is rewritten to the export
// size first and the viewBox left untouched.
function resizeSvgSource(svgText, size) {
  return svgText.replace(/<svg\b[^>]*>/i, (tag) =>
    tag
      .replace(/\bwidth="[^"]*"/i, `width="${size}"`)
      .replace(/\bheight="[^"]*"/i, `height="${size}"`),
  );
}

function loadImageElement(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to rasterize icon"));
    image.src = url;
  });
}

async function svgSourceToPngBlob(svgText, size) {
  const blob = new Blob([resizeSvgSource(svgText, size)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);

  try {
    const image = await loadImageElement(url);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    canvas.getContext("2d").drawImage(image, 0, 0, size, size);

    return await new Promise((resolve, reject) => {
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          resolve(pngBlob);
        } else {
          reject(new Error("Unable to encode icon as PNG"));
        }
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Synchronous, so a tile can be built already wearing the active colour.
// Returns null until the source has been warmed into the cache.
function recoloredDataUri(src, color) {
  const svgText = svgSourceText.get(src);
  if (svgText === undefined) {
    return null;
  }

  // The colour picker fires on every drag step, so this is scoped to a single
  // colour rather than growing an entry per colour ever touched.
  if (recoloredUriColor !== color) {
    recoloredUriCache.clear();
    recoloredUriColor = color;
  }

  let uri = recoloredUriCache.get(src);
  if (uri === undefined) {
    uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      recolorSvgSource(svgText, color),
    )}`;
    recoloredUriCache.set(src, uri);
  }

  return uri;
}

function warmSvgCache() {
  return Promise.allSettled(
    iconSections.flatMap((section) =>
      section.icons.map((icon) => loadSvgSource(icon.src)),
    ),
  );
}

// Coalesces the colour picker's per-drag-step "input" events into one render
// per frame.
function applyColor(color) {
  currentColor = color;
  if (pendingColorFrame !== null) {
    return;
  }

  pendingColorFrame = requestAnimationFrame(() => {
    pendingColorFrame = null;
    renderColorPalette();
    renderIconSections();
  });
}

function createIconButton(icon) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-item";
  button.dataset.src = icon.src;
  button.title = icon.label;
  button.setAttribute("aria-label", `Copy ${icon.label} icon`);

  const img = document.createElement("img");
  img.alt = icon.label;
  // Set once, already recoloured. Assigning icon.src first and swapping in the
  // recoloured copy asynchronously made every tile flash its original hue on
  // each render. Falls back to the file itself if its source failed to load.
  img.src = recoloredDataUri(icon.src, currentColor) ?? icon.src;
  button.appendChild(img);

  // 62 outline glyphs at 28px are hard to tell apart (Server vs Server Rack vs
  // NAS), so each tile is captioned rather than relying on the hover tooltip.
  const label = document.createElement("span");
  label.className = "icon-item-label";
  label.textContent = icon.label;
  button.appendChild(label);

  const badge = document.createElement("span");
  badge.className = "copy-badge";
  badge.textContent = "Copied";
  button.appendChild(badge);

  // A native <button> already activates on Enter and Space; the extra keydown
  // handler only added a repeat-copy path when Enter was held down.
  button.addEventListener("click", () => copyIconImage(button));

  return button;
}

function renderColorPalette() {
  const palette = document.getElementById("color-palette");
  if (!palette) return;

  palette.textContent = "";

  ICON_COLOR_PALETTE.forEach(({ value, name }) => {
    const isOriginal = value === ORIGINAL_COLOR;
    const isActive = currentColor === value;
    const label = isOriginal
      ? "Restore original icon colors"
      : `Use ${name} as icon color`;

    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = ["color-swatch", isOriginal ? "is-original" : "", isActive ? "active" : ""]
      .filter(Boolean)
      .join(" ");

    if (!isOriginal) {
      swatch.style.setProperty("--swatch-color", value);
    }

    swatch.title = label;
    swatch.setAttribute("aria-label", label);
    swatch.setAttribute("aria-pressed", String(isActive));
    swatch.addEventListener("click", () => {
      // type="color" has no way to represent the sentinel, so the picker keeps
      // whatever custom colour was last staged.
      if (!isOriginal) {
        const colorPicker = document.getElementById("custom-color-picker");
        if (colorPicker) {
          colorPicker.value = value;
        }
      }
      applyColor(value);
    });

    palette.appendChild(swatch);
  });
}

function renderIconSections(sections = null) {
  const container = document.getElementById("icons-container");
  if (!container) return;

  const query = currentQuery.trim();
  const resolvedSections = sections ?? filterIconSections(currentQuery).sections;
  container.textContent = "";
  renderedTiles = [];

  if (resolvedSections.length === 0) {
    const empty = document.createElement("div");
    empty.className = "no-results";
    empty.textContent = query
      ? `No icons match "${query}"`
      : "No icons are available.";
    container.appendChild(empty);
    return;
  }

  resolvedSections.forEach((section) => {
    const sectionEl = document.createElement("section");
    sectionEl.className = "icon-section";

    const title = document.createElement("h2");
    title.textContent = section.title;

    const count = document.createElement("span");
    count.className = "icon-section-count";
    count.textContent = String(section.icons.length);
    title.appendChild(count);

    sectionEl.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "icon-grid";

    section.icons.forEach((icon) => {
      const tile = createIconButton(icon);
      renderedTiles.push(tile);
      grid.appendChild(tile);
    });

    sectionEl.appendChild(grid);
    container.appendChild(sectionEl);
  });
}

function handleSearchInput(event) {
  currentQuery = event.target.value;
  const { sections, invalidRegex } = filterIconSections(currentQuery);
  showStatus(
    invalidRegex ? "Invalid regex pattern." : STATUS_DEFAULT,
    invalidRegex,
  );
  renderIconSections(sections);
}

document.addEventListener("DOMContentLoaded", async () => {
  const searchInput = document.getElementById("icon-search");
  if (searchInput) {
    searchInput.addEventListener("input", handleSearchInput);
    searchInput.addEventListener("keydown", handleSearchKeydown);
    // The autofocus attribute is unreliable in extension popups, so the focus
    // is also set explicitly - before the await, so typing works immediately.
    searchInput.focus();
  }

  document.addEventListener("keydown", handleGridKeydown);

  const colorPicker = document.getElementById("custom-color-picker");
  if (colorPicker) {
    // Left at its markup value while "Original" is active, since type="color"
    // cannot represent the sentinel.
    if (currentColor !== ORIGINAL_COLOR) {
      colorPicker.value = currentColor;
    }
    colorPicker.addEventListener("input", (event) => {
      applyColor(event.target.value);
    });
  }

  renderIconTotal();
  renderColorPalette();
  showStatus(STATUS_LOADING);

  // Warming first means the opening paint is already correctly coloured, with
  // no flash and no per-keystroke refetching.
  await warmSvgCache();

  showStatus(STATUS_DEFAULT);
  renderIconSections();
});
