import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

/** The full address of a guest page, as it goes into the QR code. */
function guestUrl(path: string): string {
  return window.location.origin + path;
}

/** The QR code is drawn here, on this device. The link is sent nowhere. */
export function QrCode({ path, label }: { path: string; label: string }) {
  return (
    <span className="cybrez-qr">
      <QRCodeSVG value={guestUrl(path)} size={176} level="M" marginSize={2} title={label} />
    </span>
  );
}

/** On this computer only, a phone cannot open the link yet. */
export function LocalNote() {
  if (!["localhost", "127.0.0.1"].includes(window.location.hostname)) return null;
  return (
    <p className="cybrez-muted">
      CYBREZ runs only on this computer now, so a phone cannot open these codes
      yet. Print them after the website is online. Until then, use “Open”.
    </p>
  );
}

export function LinkButtons({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(guestUrl(path));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", guestUrl(path));
    }
  }
  return (
    <>
      <button
        type="button"
        className="cybrez-button cybrez-button-secondary"
        onClick={copy}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
      <a
        className="cybrez-button cybrez-button-secondary"
        href={path}
        target="_blank"
        rel="noreferrer"
      >
        Open
      </a>
    </>
  );
}

/** Cards to print, cut out and put on the tables. */
export function PrintSheet({
  title,
  codes,
}: {
  title: string;
  codes: { path: string; name: string; text: string }[];
}) {
  return (
    <main className="cybrez-print">
      <div className="cybrez-print-bar">
        <LocalNote />
        <button
          type="button"
          className="cybrez-button cybrez-button-primary"
          onClick={() => window.print()}
        >
          Print
        </button>
      </div>
      <ul>
        {codes.map((code) => (
          <li key={code.path}>
            <strong>{title}</strong>
            <QrCode path={code.path} label={code.name} />
            <b>{code.name}</b>
            <span>{code.text}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
