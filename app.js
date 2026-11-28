const UBIXEL_DEFAULTS = {
  company: "UBIXEL",
  tagline: "L'innovation sans limites",
  website: "https://www.ubixel.com",
  socials: {
    linkedin: "https://www.linkedin.com/company/ubixel/",
    tiktok: "https://www.tiktok.com/@ubixel.isl",
    facebook: "https://www.facebook.com/share/18pHCpcwpT/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/ubixel?avpt=dTVncmEzNXhremF4&utm_source=qr",
    x: "https://x.com/ubixelisl?s=11"
  }
};

const params = new URLSearchParams(window.location.search);
const cardId = params.get("card");

const byId = (id) => document.getElementById(id);
const safeText = (id, value) => { byId(id).textContent = value || ""; };

function normalizePhone(phone) {
  return (phone || "").replace(/[^\d+]/g, "");
}

function createVCard(p) {
  const parts = (p.name || "").trim().split(/\s+/);
  const firstName = parts[0] || "";
  const lastName = parts.slice(1).join(" ") || "";

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lastName};${firstName};;;`,
    `FN:${p.name || ""}`,
    `ORG:${p.company || UBIXEL_DEFAULTS.company}`,
    `TITLE:${p.title_fr || ""}`,
    p.phone ? `TEL;TYPE=CELL,VOICE:${normalizePhone(p.phone)}` : "",
    p.email ? `EMAIL;TYPE=WORK,INTERNET:${p.email}` : "",
    `URL:${p.website || UBIXEL_DEFAULTS.website}`,
    p.location ? `ADR;TYPE=WORK:;;${p.location};;;;` : "",
    "END:VCARD"
  ].filter(Boolean);
  return lines.join("\r\n");
}

function downloadVCard(p) {
  const blob = new Blob([createVCard(p)], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(p.name || "contact").replace(/\s+/g, "-")}.vcf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  const btn = byId("save-contact");
  const original = btn.textContent;
  btn.textContent = "✓ Contact téléchargé";
  setTimeout(() => { btn.textContent = original; }, 2500);
}

function renderSocials(socials = {}) {
  const merged = { ...UBIXEL_DEFAULTS.socials, ...socials };
  const labels = [
    ["linkedin", "in"],
    ["tiktok", "♪"],
    ["facebook", "f"],
    ["instagram", "◎"],
    ["x", "𝕏"]
  ];
  const container = byId("socials");
  container.innerHTML = "";
  labels.forEach(([key, label]) => {
    const url = merged[key];
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label;
    a.setAttribute("aria-label", key);
    container.appendChild(a);
  });
}

async function init() {
  if (!cardId) {
    safeText("person-name", "Carte UBIXEL");
    safeText("title-fr", "Identifiant de carte manquant dans l'URL (?card=...)");
    renderSocials();
    return;
  }
  try {
    const response = await fetch(`data/${encodeURIComponent(cardId)}.json`);
    if (!response.ok) throw new Error("Fiche introuvable");
    const p = await response.json();

    document.title = `${p.name} | UBIXEL`;
    safeText("person-name", p.name);
    safeText("title-fr", p.title_fr);
    safeText("title-en", p.title_en);
    safeText("location", p.location);
    if (p.logo) byId("logo").src = p.logo;

    const phone = normalizePhone(p.phone);
    const whatsapp = (p.whatsapp || phone).replace(/\D/g, "");
    byId("call-link").href = phone ? `tel:${phone}` : "#";
    byId("sms-link").href = phone ? `sms:${phone}` : "#";
    byId("whatsapp-link").href = whatsapp ? `https://wa.me/${whatsapp}` : "#";
    byId("email-link").href = p.email ? `mailto:${p.email}` : "#";
    byId("website-link").href = p.website || UBIXEL_DEFAULTS.website;
    byId("save-contact").addEventListener("click", () => downloadVCard(p));
    renderSocials(p.socials);
  } catch (error) {
    safeText("person-name", "Carte introuvable");
    safeText("title-fr", "Vérifiez le QR code ou contactez UBIXEL.");
    renderSocials();
    console.error(error);
  }
}

byId("phone-toggle").addEventListener("click", () => {
  const options = byId("phone-options");
  const icon = byId("phone-toggle").querySelector("span");
  options.classList.toggle("hidden");
  icon.textContent = options.classList.contains("hidden") ? "＋" : "－";
});

byId("year").textContent = new Date().getFullYear();
init();