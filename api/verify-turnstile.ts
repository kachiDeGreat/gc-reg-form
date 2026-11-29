/// <reference types="node" />

interface ApiRequest {
  method?: string;
  body?: { token?: string };
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({
      success: false,
      error: 'TURNSTILE_SECRET_KEY is not configured on the server.',
    });
  }

  const token = req.body?.token;
  if (!token) {
    return res.status(400).json({ success: false, error: 'Missing Turnstile token.' });
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const remoteIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : undefined;

  const formData = new URLSearchParams();
  formData.append('secret', secretKey);
  formData.append('response', token);
  if (remoteIp) {
    formData.append('remoteip', remoteIp);
  }

  const verifyResponse = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    }
  );

  const outcome = (await verifyResponse.json()) as {
    success: boolean;
    'error-codes'?: string[];
  };

  if (!outcome.success) {
    return res.status(403).json({
      success: false,
      error: 'Human verification failed. Please try again.',
      codes: outcome['error-codes'] ?? [],
    });
  }

  return res.status(200).json({ success: true });
}
