import { CONTACT } from "@/lib/contact";

/**
 * vCard download endpoint.
 *
 * Returns a .vcf file (vCard 3.0) that mobile contacts apps recognize.
 * Pulled live from CONTACT — update lib/contact.ts and this stays in sync.
 */
export async function GET() {
  const c = CONTACT;

  // vCard 3.0 — broadest compatibility (iOS Contacts, Android, Outlook, Gmail).
  // Each line ends with \r\n per spec.
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${c.lastName};${c.firstName};;;`,
    `FN:${c.firstName} ${c.lastName}`,
    `ORG:${c.org}`,
    `TITLE:${c.title}`,
    `EMAIL;TYPE=INTERNET,WORK:${c.email}`,
    `TEL;TYPE=WORK,VOICE:${c.officePhone}`,
    `TEL;TYPE=CELL,VOICE:${c.directPhone}`,
    `URL:${c.website}`,
    `URL;TYPE=BOOKING:${c.calUrl}`,
    `ADR;TYPE=WORK:;;${c.address.street};${c.address.city};${c.address.region};${c.address.postal};${c.address.country}`,
    `REV:${new Date().toISOString()}`,
    "END:VCARD",
  ];

  const vcard = lines.join("\r\n") + "\r\n";

  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${c.firstName}-${c.lastName}.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
