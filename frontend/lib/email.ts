// Dev-friendly email sender. In production, set RESEND_API_KEY (and optionally
// RESEND_FROM) to send real emails via Resend. Otherwise the verification link is
// printed to the server console so you can click it during development.

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.RESEND_FROM || "onboarding@resend.dev";

export async function sendVerificationEmailMessage(to: string, url: string) {
  if (RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM,
          to,
          subject: "Verify your email address",
          html: `<p>Click the link below to verify your email address:</p><p><a href="${url}">${url}</a></p><p>This link expires in 1 hour.</p>`,
        }),
      });
      if (!res.ok) {
        console.error("[email] Resend failed:", res.status, await res.text());
      } else {
        console.log("[email] Verification email sent to", to);
      }
    } catch (e) {
      console.error("[email] Resend error:", e);
    }
    return;
  }

  // Dev fallback: print the link so the developer can click it.
  console.log("\n========== EMAIL VERIFICATION ==========");
  console.log("To:", to);
  console.log("Verify URL:", url);
  console.log("=======================================\n");
}