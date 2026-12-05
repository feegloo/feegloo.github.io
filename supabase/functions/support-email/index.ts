import nodemailer from "npm:nodemailer@10.6.3";

const gmailAddress = "olek.figiel@gmail.com";
const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const tokenPattern = /^[0-9a-f]{64}$/i;

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response(null, { status: 405 });
  }

  const token = request.headers.get("x-support-webhook-token") ?? "";
  if (!tokenPattern.test(token)) {
    return new Response(null, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const requestId = payload?.request_id;
  if (typeof requestId !== "string" || !uuidPattern.test(requestId)) {
    return new Response(null, { status: 400 });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const recordResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/get_support_email_request`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ request_id: requestId, webhook_token: token }),
      signal: AbortSignal.timeout(5000),
    });

    if (!recordResponse.ok) {
      console.error("Could not read support request", requestId, recordResponse.status);
      return new Response(null, { status: 502 });
    }

    const record = await recordResponse.json();
    if (!record) {
      return new Response(null, { status: 403 });
    }

    const password = Deno.env.get("GMAIL_SMTP_PASSWORD")?.replace(/\s/g, "");
    if (!password) {
      console.error("GMAIL_SMTP_PASSWORD is missing", requestId);
      return new Response(null, { status: 503 });
    }

    const smtp = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: gmailAddress, pass: password },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    await smtp.sendMail({
      from: gmailAddress,
      to: gmailAddress,
      replyTo: { name: "", address: record.email },
      subject: "HRV Breathing Support | New request",
      text: `Email: ${record.email}\nRequest ID: ${requestId}\n\n${record.message}`,
    });

    console.info("Support email accepted by Gmail SMTP", requestId);
    return new Response(null, { status: 204 });
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "UNKNOWN";
    console.error("Support email failed", requestId, code);
    return new Response(null, { status: 502 });
  }
});
