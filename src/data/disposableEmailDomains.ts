export const DISPOSABLE_EMAIL_DOMAINS = new Set<string>([
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '10minmail.com',
  '20minutemail.com',
  '33mail.com',
  'anonbox.net',
  'binkmail.com',
  'burnermail.io',
  'byom.de',
  'cock.li',
  'crazymailing.com',
  'discard.email',
  'dispostable.com',
  'dodgeit.com',
  'dodgit.com',
  'drdrb.net',
  'e4ward.com',
  'emailondeck.com',
  'emailtemporanea.com',
  'emailtemporanea.net',
  'emailthe.net',
  'fakemail.net',
  'fakemailgenerator.com',
  'fakeinbox.com',
  'filzmail.com',
  'getairmail.com',
  'getnada.com',
  'grr.la',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamailblock.com',
  'harakirimail.com',
  'incognitomail.com',
  'inboxalias.com',
  'jetable.org',
  'kasmail.com',
  'mailcatch.com',
  'maildrop.cc',
  'mailexpire.com',
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'mailinator2.com',
  'mailnesia.com',
  'mailnull.com',
  'mailsac.com',
  'mailtemp.info',
  'mailtothis.com',
  'mintemail.com',
  'mohmal.com',
  'mt2015.com',
  'mytemp.email',
  'nada.email',
  'no-spam.ws',
  'nomail.xl.cx',
  'nowmymail.com',
  'owlpic.com',
  'pokemail.net',
  'putthisinyourspamdatabase.com',
  'quickinbox.com',
  'rmqkr.net',
  'sharklasers.com',
  'shitmail.me',
  'sneakemail.com',
  'soodonims.com',
  'spam4.me',
  'spambox.us',
  'spamcero.com',
  'spamex.com',
  'spamgourmet.com',
  'spamherelots.com',
  'spamhole.com',
  'spaml.com',
  'spammotel.com',
  'spamobox.com',
  'temp-mail.io',
  'temp-mail.org',
  'temp-mail.ru',
  'tempail.com',
  'tempalias.com',
  'tempe-mail.com',
  'tempemail.co.za',
  'tempemail.com',
  'tempemail.net',
  'tempinbox.co.uk',
  'tempinbox.com',
  'tempmail.co',
  'tempmail.com',
  'tempmail.de',
  'tempmail.dev',
  'tempmail.io',
  'tempmail.net',
  'tempmail.org',
  'tempmailaddress.com',
  'tempmailo.com',
  'tempr.email',
  'throwam.com',
  'throwawayemailaddress.com',
  'throwawaymail.com',
  'tmail.ws',
  'tmailinator.com',
  'trash-mail.at',
  'trash-mail.com',
  'trash2009.com',
  'trashmail.at',
  'trashmail.com',
  'trashmail.de',
  'trashmail.me',
  'trashmail.net',
  'trashmail.org',
  'trashmailer.com',
  'wegwerfmail.de',
  'wegwerfmail.net',
  'wegwerfmail.org',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'zippymail.info',
]);

export const TRUSTED_EMAIL_DOMAINS = new Set<string>([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'gmx.com',
  'yandex.com',
  'graceconsulate.church',
]);

const TEMP_DOMAIN_PATTERN =
  /(temp-?mail|tempmail|10min|20min|throwaway|guerrilla|burner|trash-?mail|mailinator|fakeinbox|disposable|yopmail|maildrop)/i;

export function isDisposableEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1];
  if (!domain) return false;
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) return true;
  if (TEMP_DOMAIN_PATTERN.test(domain)) return true;

  const parts = domain.split('.');
  for (let i = 1; i < parts.length - 1; i += 1) {
    const parentDomain = parts.slice(i).join('.');
    if (DISPOSABLE_EMAIL_DOMAINS.has(parentDomain)) {
      return true;
    }
  }
  return false;
}

const emailCheckCache = new Map<string, Promise<boolean>>();

export function checkLiveDisposableEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const domain = normalized.split('@')[1];
  if (!domain) return Promise.resolve(false);
  if (TRUSTED_EMAIL_DOMAINS.has(domain)) return Promise.resolve(false);
  if (isDisposableEmail(normalized)) return Promise.resolve(true);

  const cached = emailCheckCache.get(domain);
  if (cached) return cached;

  const lookupPromise = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1800);

    try {
      const response = await fetch(
        `https://disposable.debounce.io/?email=${encodeURIComponent(normalized)}`,
        { signal: controller.signal }
      );
      if (!response.ok) return false;
      const data = (await response.json()) as { disposable?: string | boolean };
      return data.disposable === 'true' || data.disposable === true;
    } catch {
      return false;
    } finally {
      window.clearTimeout(timer);
    }
  })();

  emailCheckCache.set(domain, lookupPromise);
  return lookupPromise;
}
