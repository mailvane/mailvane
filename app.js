/* MailVane Free Browser Micro-Tool — 100% Client-Side, Zero Tracking */
const PROVIDERS = [
  { id: "gws", name: "Google Workspace", include: "include:_spf.google.com", lookups: 3, checked: true },
  { id: "m365", name: "Microsoft 365", include: "include:spf.protection.outlook.com", lookups: 2, checked: false },
  { id: "sendgrid", name: "SendGrid", include: "include:sendgrid.net", lookups: 1, checked: true },
  { id: "mailchimp", name: "Mailchimp", include: "include:servers.mcsv.net", lookups: 1, checked: false },
  { id: "postmark", name: "Postmark", include: "include:spf.mtasv.net", lookups: 1, checked: false },
  { id: "klaviyo", name: "Klaviyo", include: "include:klaviyo.com", lookups: 1, checked: false },
  { id: "ses", name: "Amazon SES", include: "include:amazonses.com", lookups: 1, checked: false },
  { id: "hubspot", name: "HubSpot", include: "include:_spf.hubspotemail.net", lookups: 2, checked: false },
  { id: "zendesk", name: "Zendesk", include: "include:mail.zendesk.com", lookups: 2, checked: false },
  { id: "zoho", name: "Zoho Mail", include: "include:zoho.com", lookups: 1, checked: false }
];

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });
}

function initSpf() {
  const grid = document.getElementById("provider-grid");
  grid.innerHTML = PROVIDERS.map(p => `
    <label class="provider-chip ${p.checked ? "selected" : ""}" data-id="${p.id}">
      <span><input type="checkbox" value="${p.id}" ${p.checked ? "checked" : ""}> ${p.name}</span>
      <span class="lkp-pill">${p.lookups} lkp</span>
    </label>
  `).join("");

  grid.querySelectorAll("input").forEach(inp => {
    inp.addEventListener("change", () => {
      inp.closest(".provider-chip").classList.toggle("selected", inp.checked);
      updateSpf();
    });
  });
  ["spf-custom-includes", "spf-ips", "spf-all"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateSpf);
  });
  updateSpf();
}

function updateSpf() {
  const selectedIds = Array.from(document.querySelectorAll("#provider-grid input:checked")).map(i => i.value);
  const parts = ["v=spf1"];
  let lookups = 0;

  PROVIDERS.forEach(p => {
    if (selectedIds.includes(p.id)) {
      parts.push(p.include);
      lookups += p.lookups;
    }
  });

  const customInc = document.getElementById("spf-custom-includes").value.trim();
  if (customInc) {
    customInc.split(/[\s,]+/).filter(Boolean).forEach(dom => {
      const clean = dom.replace(/^include:/i, "");
      parts.push("include:" + clean);
      lookups += 1;
    });
  }

  const ips = document.getElementById("spf-ips").value.trim();
  if (ips) {
    ips.split(/[\s,]+/).filter(Boolean).forEach(ip => {
      if (ip.includes(":")) parts.push("ip6:" + ip.replace(/^ip6:/i, ""));
      else parts.push("ip4:" + ip.replace(/^ip4:/i, ""));
    });
  }

  const allPolicy = document.getElementById("spf-all").value;
  parts.push(allPolicy);

  const record = parts.join(" ");
  document.getElementById("spf-output").textContent = record;
  document.getElementById("spf-lookup-count").textContent = lookups + " / 10 DNS Lookups";

  const pct = Math.min(100, (lookups / 10) * 100);
  const fill = document.getElementById("spf-meter-fill");
  const badge = document.getElementById("spf-status-badge");
  const advice = document.getElementById("spf-advice");
  fill.style.width = pct + "%";

  if (lookups > 10) {
    fill.style.background = "#dc2626";
    badge.className = "status-badge status-bad";
    badge.textContent = "OVER RFC 7208 LIMIT — SPF PermError Risk";
    advice.textContent = "Move marketing or transactional senders (e.g., Mailchimp, SendGrid) to a dedicated subdomain like mail.yourdomain.com to stay under 10 lookups.";
  } else if (lookups >= 8) {
    fill.style.background = "#d97706";
    badge.className = "status-badge status-warn";
    badge.textContent = "Near Limit (" + lookups + "/10) — Little Headroom";
    advice.textContent = "Valid today, but adding one more provider with nested includes could break SPF. Consider isolating bulk senders to subdomains.";
  } else {
    fill.style.background = "#16a34a";
    badge.className = "status-badge status-ok";
    badge.textContent = "Valid & Safe (" + lookups + "/10 Lookups)";
    advice.textContent = "Well within the RFC 7208 10-lookup limit. Publish as a single TXT record on your root domain (@).";
  }
}

function initDmarc() {
  ["dmarc-domain", "dmarc-p", "dmarc-sp", "dmarc-pct", "dmarc-adkim", "dmarc-aspf", "dmarc-rua"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateDmarc);
  });
  document.getElementById("dmarc-inspect-input").addEventListener("input", inspectDmarc);
  updateDmarc();
  inspectDmarc();
}

function updateDmarc() {
  const dom = (document.getElementById("dmarc-domain").value.trim() || "example.com").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const p = document.getElementById("dmarc-p").value;
  const sp = document.getElementById("dmarc-sp").value;
  const pct = document.getElementById("dmarc-pct").value;
  const adkim = document.getElementById("dmarc-adkim").value;
  const aspf = document.getElementById("dmarc-aspf").value;
  const rua = document.getElementById("dmarc-rua").value.trim();

  const tags = ["v=DMARC1", "p=" + p];
  if (sp && sp !== "inherit") tags.push("sp=" + sp);
  if (pct && pct !== "100") tags.push("pct=" + pct);
  tags.push("adkim=" + adkim);
  tags.push("aspf=" + aspf);
  if (rua) {
    const cleanRua = rua.split(",").map(e => {
      const t = e.trim();
      return t.startsWith("mailto:") ? t : "mailto:" + t;
    }).join(",");
    tags.push("rua=" + cleanRua);
  }
  const rec = tags.join("; ") + ";";
  document.getElementById("dmarc-host-preview").textContent = "_dmarc." + dom;
  document.getElementById("dmarc-output").textContent = rec;
}

function inspectDmarc() {
  const raw = document.getElementById("dmarc-inspect-input").value.trim();
  const list = document.getElementById("dmarc-decoded");
  if (!raw) { list.innerHTML = ""; return; }
  const map = {
    v: v => v === "DMARC1" ? "Valid DMARC version 1 header." : "Invalid version (must be DMARC1).",
    p: v => ({ none: "Monitoring only — failing mail is still delivered.", quarantine: "Failing mail is routed to Spam/Junk.", reject: "Maximum protection — failing mail is blocked outright." }[v] || "Unknown policy: " + v),
    sp: v => "Subdomain policy: " + v + ".",
    pct: v => "Applies enforcement to " + v + "% of failing messages.",
    adkim: v => v === "s" ? "Strict DKIM alignment (exact domain match)." : "Relaxed DKIM alignment (subdomains allowed).",
    aspf: v => v === "s" ? "Strict SPF alignment (exact domain match)." : "Relaxed SPF alignment (subdomains allowed).",
    rua: v => "Aggregate XML reports sent to " + v + ".",
    ruf: v => "Forensic failure reports sent to " + v + "."
  };
  const items = raw.split(";").map(s => s.trim()).filter(Boolean).map(pair => {
    const idx = pair.indexOf("=");
    if (idx < 0) return `<li><strong>${pair}</strong> — Unrecognized syntax</li>`;
    const k = pair.slice(0, idx).trim().toLowerCase();
    const v = pair.slice(idx + 1).trim();
    const desc = map[k] ? map[k](v) : "Optional tag (" + v + ").";
    return `<li><strong>${k}=${v}</strong> — ${desc}</li>`;
  });
  list.innerHTML = items.join("");
}

function initMtaSts() {
  ["sts-domain", "sts-mode", "sts-maxage", "sts-mx", "sts-rua"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateMtaSts);
  });
  updateMtaSts();
}

function updateMtaSts() {
  const dom = (document.getElementById("sts-domain").value.trim() || "example.com");
  const mode = document.getElementById("sts-mode").value;
  const maxAge = document.getElementById("sts-maxage").value || "604800";
  const mxLines = document.getElementById("sts-mx").value.trim().split(/\n+/).filter(Boolean);
  const rua = document.getElementById("sts-rua").value.trim() || ("tls-reports@" + dom);
  const policyId = new Date().toISOString().slice(0, 10).replace(/-/g, "") + "01";

  document.getElementById("sts-txt-host").textContent = "_mta-sts." + dom;
  document.getElementById("sts-txt-output").textContent = "v=STSv1; id=" + policyId;
  document.getElementById("tls-txt-host").textContent = "_smtp._tls." + dom;
  document.getElementById("tls-txt-output").textContent = "v=TLSRPTv1; rua=mailto:" + rua.replace(/^mailto:/i, "");
  document.getElementById("sts-policy-output").textContent = [
    "version: STSv1",
    "mode: " + mode,
    ...mxLines.map(m => "mx: " + m.trim()),
    "max_age: " + maxAge
  ].join("\n");
}

function copyText(elId, btn) {
  const txt = document.getElementById(elId).textContent;
  navigator.clipboard?.writeText(txt).catch(() => {});
  const old = btn.textContent;
  btn.textContent = "Copied!";
  setTimeout(() => { btn.textContent = old; }, 1400);
}

window.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initSpf();
  initDmarc();
  initMtaSts();
});
