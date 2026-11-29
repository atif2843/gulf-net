type Enquiry = {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function confirmationEmail(enquiry: Enquiry) {
  const { name, company, email, phone, service, message } = enquiry;
  const details = [
    ["Name", name],
    ["Company", company || "Not provided"],
    ["Email", email],
    ["Phone", phone || "Not provided"],
    ["Service of interest", service],
    ["Message", message],
  ];
  const text = [
    `Hello ${name},`,
    "",
    "Thank you for contacting GULF NET. We have received your enquiry and our team will review it.",
    "",
    "About GULF NET",
    "GULF NET provides internet connectivity, enterprise networking, IT infrastructure and security solutions in Saudi Arabia.",
    "",
    "Your enquiry",
    ...details.map(([label, value]) => `${label}: ${value}`),
    "",
    "If you need to add anything, reply to this email or contact info@gulf-net.com.",
    "",
    "GULF NET",
  ].join("\n");
  const rows = details
    .map(
      ([label, value]) => `
        <tr><td style="padding:10px 0;border-bottom:1px solid #dce8e5;">
          <div style="font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#46645f;">${escapeHtml(label)}</div>
          <div style="padding-top:5px;font-size:14px;line-height:1.6;color:#102c32;overflow-wrap:anywhere;">${escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>")}</div>
        </td></tr>`,
    )
    .join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#eef4f1;font-family:Arial,sans-serif;color:#102c32;">
  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;">
    <tr><td style="padding:30px;background:#0d2530;color:#ffffff;">
      <div style="font-size:20px;font-weight:bold;letter-spacing:2px;color:#75e4bd;">GULF NET</div>
      <div style="padding-top:8px;font-size:11px;letter-spacing:2px;color:#c6d9d4;">NETWORKING SOLUTIONS</div>
    </td></tr>
    <tr><td style="padding:30px;">
      <div style="font-size:12px;font-weight:bold;letter-spacing:1px;color:#317c68;">ENQUIRY RECEIVED</div>
      <h1 style="margin:12px 0 16px;font-size:26px;line-height:1.25;color:#102c32;">Thank you for getting in touch.</h1>
      <p style="font-size:15px;line-height:1.7;">Hello ${escapeHtml(name)},</p>
      <p style="font-size:15px;line-height:1.7;">We have received your enquiry and our team will review it.</p>
      <div style="margin:24px 0;padding:20px;background:#eef7f3;border-left:3px solid #58bd99;">
        <div style="font-size:12px;font-weight:bold;letter-spacing:1px;color:#317c68;">ABOUT GULF NET</div>
        <p style="margin:10px 0 0;font-size:14px;line-height:1.7;">GULF NET provides internet connectivity, enterprise networking, IT infrastructure and security solutions in Saudi Arabia.</p>
      </div>
      <h2 style="margin:28px 0 8px;font-size:18px;">Your enquiry</h2>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${rows}</table>
      <p style="margin:24px 0 0;font-size:13px;line-height:1.7;color:#46645f;">Need to add anything? Reply to this email or contact <a href="mailto:info@gulf-net.com" style="color:#176f59;">info@gulf-net.com</a>.</p>
    </td></tr>
    <tr><td style="padding:20px 30px;background:#0d2530;color:#c6d9d4;font-size:12px;">GULF NET &nbsp;|&nbsp; Saudi Arabia</td></tr>
  </table>
</body></html>`;
  return { text, html };
}
