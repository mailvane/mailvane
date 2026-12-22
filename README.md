# MailVane — Free SPF, DMARC & MTA-STS Record Generator

**Live demo:** https://mailvane.pages.dev/

MailVane is a small, free, browser-only tool for building and checking the DNS records that decide whether your mail lands in the inbox or gets rejected: **SPF, DMARC, MTA-STS and TLS-RPT**. It is a single static page (HTML + CSS + vanilla JavaScript). There is no backend, no signup, no cookies, no analytics and no telemetry. Nothing you type leaves your browser.

It was built for the Google, Yahoo and Microsoft bulk-sender requirements, where missing or broken SPF/DMARC records now get mail throttled or rejected.

![MailVane SPF builder with the RFC 7208 10-lookup counter](screenshot.png)

## Features

### 1. SPF Builder & 10-Lookup Counter
- Tick the senders you use (Google Workspace, Microsoft 365, SendGrid, Mailchimp, Postmark, Klaviyo, Amazon SES, HubSpot, Zendesk, Zoho Mail), including their nested lookup costs.
- Add custom `include:` domains and dedicated sending IPv4/IPv6 addresses (these cost 0 lookups).
- Choose the failure policy (`~all` softfail or `-all` fail).
- Live **RFC 7208 lookup budget** (`x / 10`) with a status badge (Valid & Safe / Near Limit / Over Limit) and plain-English advice, such as moving marketing senders to a subdomain.
- One-click copy of the generated TXT record.

### 2. DMARC Generator & Plain-English Inspector
- Build a DMARC record: policy (`p=none` / `quarantine` / `reject`), subdomain policy, percentage, DKIM/SPF alignment, and `rua`/`ruf` report addresses.
- Shows the exact host to publish it on (`_dmarc.yourdomain.com`).
- Paste an existing DMARC record and get each tag decoded into plain English.

### 3. MTA-STS & TLS-RPT Builder
- Generates the `_mta-sts` TXT record, the `_smtp._tls` TLS-RPT TXT record, and the `/.well-known/mta-sts.txt` policy file contents, with the correct policy file path.

### Privacy
- 100% client-side. The JavaScript makes **no network requests** (you can check `app.js`).
- Works offline once the page is loaded. You can also just open `index.html` from disk.

## Run it locally

No build step and no dependencies:

```bash
git clone https://github.com/<your-org>/mailvane.git
cd mailvane
python3 -m http.server 8080
# open http://localhost:8080
```

Or double-click `index.html`.

To host your own copy, drop the files on any static host (GitHub Pages, Cloudflare Pages, Netlify, an internal web server).

## Guides

Step-by-step copy-paste guides on the live site:
- SPF 10-lookup limit: https://mailvane.pages.dev/spf-10-lookup-limit/
- Microsoft 365 DMARC setup: https://mailvane.pages.dev/microsoft-365-dmarc-setup/
- Google Workspace DMARC setup: https://mailvane.pages.dev/google-workspace-dmarc-setup/
- How to read DMARC XML aggregate reports: https://mailvane.pages.dev/dmarc-xml-report-reader/
- MTA-STS & TLS-RPT guide: https://mailvane.pages.dev/mta-sts-tls-rpt-guide/

## Pro Kit & MSP Pack

This free tool handles one domain at a time in the browser. If you manage many domains, or you are rolling DMARC out for clients, the optional paid **MailVane Pro Kit** (one-time $24 USD) adds the offline, bulk and reporting pieces:

- Offline HTML workbench with a drag-and-drop DMARC XML aggregate report parser (exports CSV)
- Bulk DNS audit scripts in Python and PowerShell (MX, SPF lookup count, DMARC, DKIM, MTA-STS) with CSV output
- Command-line DMARC XML parser for `.xml`, `.gz` and `.zip` reports
- 4-tab Excel domain audit and 30-day rollout tracker with an SPF lookup budget
- 2026 DMARC rollout playbook (PDF) and client email templates

Pro Kit: https://thecloudminute.gumroad.com/l/mailvane-pro-kit

The free tool in this repository stays free and MIT-licensed. The Pro Kit is separate and is not included here.

## Contributing

Issues and pull requests are welcome, for example more ESP presets, IDN/punycode handling, or BIMI record support. Please keep the tool dependency-free and client-side.

## License

[MIT](LICENSE). Copyright (c) 2026 MailVane Contributors.
