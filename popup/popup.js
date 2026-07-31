const STATUS_DEFAULT = "Click an icon to copy it.";
const COPY_BADGE_TIMEOUT = 1200;
const DEFAULT_ICON_COLOR = "#000000";
const ICON_COLOR_PALETTE = [
  "#000000",
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#0f766e",
  "#ec4899",
  "#6b7280",
];

let currentColor = DEFAULT_ICON_COLOR;
let currentQuery = "";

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

function showStatus(message, isError = false) {
  const status = document.getElementById("copy-status");
  if (!status) return;
  status.textContent = message;
  status.style.color = isError ? "#f87171" : "";
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createSearchRegex(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("/") && trimmed.lastIndexOf("/") > 0) {
    const lastSlash = trimmed.lastIndexOf("/");
    const pattern = trimmed.slice(1, lastSlash);
    const flags = trimmed.slice(lastSlash + 1);

    try {
      return new RegExp(pattern, flags || "i");
    } catch (error) {
      return false;
    }
  }

  return new RegExp(escapeRegExp(trimmed), "i");
}

function filterIconSections(query) {
  if (!query.trim()) {
    return iconSections;
  }

  const regex = createSearchRegex(query);
  if (regex === false) {
    showStatus("Invalid regex pattern.", true);
    return [];
  }

  showStatus(STATUS_DEFAULT);

  return iconSections
    .map((section) => ({
      ...section,
      icons: section.icons.filter((icon) => regex.test(icon.label)),
    }))
    .filter((section) => section.icons.length > 0);
}

async function copyIconImage(button) {
  const img = button.querySelector("img");
  if (!img || !img.src) return;

  try {
    const response = await fetch(img.src);
    const blob = await response.blob();
    const item = new ClipboardItem({ [blob.type]: blob });
    await navigator.clipboard.write([item]);
    showStatus("Icon copied to clipboard.");
    button.classList.add("copied");
    setTimeout(() => button.classList.remove("copied"), COPY_BADGE_TIMEOUT);
    setTimeout(() => showStatus(STATUS_DEFAULT), 2000);
  } catch (error) {
    showStatus("Copy failed. Try again.", true);
  }
}

async function createRecoloredSvg(icon, color) {
  const response = await fetch(icon.src);
  if (!response.ok) {
    throw new Error("Unable to load icon SVG");
  }

  const svgText = await response.text();
  const recoloredSvg = svgText.replace(
    /stroke=(['"])(.*?)\1/gi,
    (_match, quote) => `stroke=${quote}${color}${quote}`,
  );
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(recoloredSvg)}`;
}

function createIconButton(icon) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-item";
  button.dataset.src = icon.src;
  button.title = icon.label;
  button.setAttribute("aria-label", `Copy ${icon.label} icon`);

  const img = document.createElement("img");
  img.src = icon.src;
  img.alt = icon.label;
  button.appendChild(img);

  createRecoloredSvg(icon, currentColor)
    .then((src) => {
      img.src = src;
    })
    .catch(() => {
      img.src = icon.src;
    });

  const badge = document.createElement("span");
  badge.className = "copy-badge";
  badge.textContent = "Copied";
  button.appendChild(badge);

  button.addEventListener("click", () => copyIconImage(button));
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      copyIconImage(button);
    }
  });

  return button;
}

function renderColorPalette() {
  const palette = document.getElementById("color-palette");
  if (!palette) return;

  palette.textContent = "";

  ICON_COLOR_PALETTE.forEach((color) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = `color-swatch${currentColor === color ? " active" : ""}`;
    swatch.style.setProperty("--swatch-color", color);
    swatch.setAttribute("aria-label", `Use ${color} as icon color`);
    swatch.addEventListener("click", () => {
      currentColor = color;
      const colorPicker = document.getElementById("custom-color-picker");
      if (colorPicker) {
        colorPicker.value = color;
      }
      renderColorPalette();
      renderIconSections(filterIconSections(currentQuery), currentQuery);
    });

    palette.appendChild(swatch);
  });
}

function renderIconSections(sections = null, query = currentQuery) {
  const container = document.getElementById("icons-container");
  if (!container) return;

  const resolvedSections = sections ?? filterIconSections(query);
  container.textContent = "";

  if (resolvedSections.length === 0) {
    const empty = document.createElement("div");
    empty.className = "no-results";
    empty.textContent = query.trim()
      ? `No icons match "${query.trim()}"`
      : "No icons are available.";
    container.appendChild(empty);
    return;
  }

  resolvedSections.forEach((section) => {
    const sectionEl = document.createElement("section");
    sectionEl.className = "icon-section";

    const title = document.createElement("h4");
    title.textContent = section.title;
    sectionEl.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "icon-grid";

    section.icons.forEach((icon) => {
      grid.appendChild(createIconButton(icon));
    });

    sectionEl.appendChild(grid);
    container.appendChild(sectionEl);
  });
}

function handleSearchInput(event) {
  currentQuery = event.target.value;
  const filtered = filterIconSections(currentQuery);
  renderIconSections(filtered, currentQuery);
}

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("icon-search");
  if (searchInput) {
    searchInput.addEventListener("input", handleSearchInput);
  }

  const colorPicker = document.getElementById("custom-color-picker");
  if (colorPicker) {
    colorPicker.value = currentColor;
    colorPicker.addEventListener("input", (event) => {
      currentColor = event.target.value;
      renderColorPalette();
      renderIconSections(filterIconSections(currentQuery), currentQuery);
    });
  }

  renderColorPalette();
  showStatus(STATUS_DEFAULT);
  renderIconSections();
});
