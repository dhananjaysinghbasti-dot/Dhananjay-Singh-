export interface SecurityReport {
  category:
    | 'url'
    | 'upi'
    | 'wifi'
    | 'vcard'
    | 'phone'
    | 'email'
    | 'whatsapp'
    | 'maps'
    | 'barcode'
    | 'text';
  status: 'safe' | 'warning' | 'danger';
  headline: string;
  notes: string[];
  canOpenExternal: boolean;
  externalUrl?: string;
  parsedMeta?: Record<string, string>;
}

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'ow.ly',
  'shorturl.at',
]);

const SUSPICIOUS_KEYWORDS = [
  'kyc-update',
  'verify-account',
  'claim-prize',
  'free-gift',
  'paypa1',
  'g00gle',
  'amaz0n',
  'sbi-kyc',
  'hdfc-verify',
  'login-secure-update',
];

const DANGEROUS_EXTENSIONS = ['.apk', '.exe', '.bat', '.cmd', '.msi', '.dmg', '.sh', '.scr'];

export function analyzeScannedContent(rawValue: string, format = 'QR_CODE'): SecurityReport {
  const trimmed = rawValue.trim();
  const lower = trimmed.toLowerCase();

  // 1. Block dangerous scripting or local execution URI schemes immediately
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return {
      category: 'text',
      status: 'danger',
      headline: 'Executable URI Scheme Blocked',
      notes: [
        'This QR code contains a scripting or local file URI that could execute unauthorized actions.',
        'Automatic execution has been prevented.',
      ],
      canOpenExternal: false,
    };
  }

  // 2. UPI payment intent inspection
  if (lower.startsWith('upi://pay')) {
    const queryIndex = trimmed.indexOf('?');
    const params = new URLSearchParams(queryIndex >= 0 ? trimmed.slice(queryIndex + 1) : '');
    const pa = params.get('pa') || 'Unknown VPA';
    const pn = params.get('pn') || 'Unknown Payee';
    const am = params.get('am') || 'Open Amount';
    const tn = params.get('tn') || '';
    const notes: string[] = [
      `Payee UPI ID: ${pa}`,
      `Recipient Name: ${pn}`,
      `Requested Amount: ${am === 'Open Amount' ? am : `₹${am}`}`,
      'Important: Verify the recipient name in your UPI app before authorizing any transfer.',
    ];
    const hasValidVpa = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/.test(pa);
    return {
      category: 'upi',
      status: hasValidVpa ? 'safe' : 'warning',
      headline: hasValidVpa ? 'NPCI UPI Payment Intent' : 'Unverified UPI Address Format',
      notes: hasValidVpa ? notes : [...notes, 'UPI VPA format appears non-standard. Double-check before paying.'],
      canOpenExternal: true,
      externalUrl: trimmed,
      parsedMeta: { pa, pn, am, tn },
    };
  }

  // 3. Wi-Fi configuration
  if (trimmed.startsWith('WIFI:')) {
    const ssidMatch = trimmed.match(/S:([^;]*)/);
    const typeMatch = trimmed.match(/T:([^;]*)/);
    const passMatch = trimmed.match(/P:([^;]*)/);
    return {
      category: 'wifi',
      status: 'safe',
      headline: 'Wi-Fi Network Configuration',
      notes: [
        `Network (SSID): ${ssidMatch?.[1] || 'Hidden'}`,
        `Encryption: ${typeMatch?.[1] || 'Open'}`,
      ],
      canOpenExternal: false,
      parsedMeta: {
        ssid: ssidMatch?.[1] || '',
        encryption: typeMatch?.[1] || 'WPA',
        password: passMatch?.[1] || '',
      },
    };
  }

  // 4. vCard contact
  if (trimmed.startsWith('BEGIN:VCARD')) {
    const fnMatch = trimmed.match(/FN:([^\r\n]*)/i);
    const telMatch = trimmed.match(/TEL[^:]*:([^\r\n]*)/i);
    const emailMatch = trimmed.match(/EMAIL[^:]*:([^\r\n]*)/i);
    return {
      category: 'vcard',
      status: 'safe',
      headline: 'Digital Contact Card (vCard)',
      notes: [
        fnMatch?.[1] ? `Contact: ${fnMatch[1]}` : 'Contact record detected',
        telMatch?.[1] ? `Phone: ${telMatch[1]}` : '',
      ].filter(Boolean),
      canOpenExternal: false,
      parsedMeta: {
        name: fnMatch?.[1] || '',
        phone: telMatch?.[1] || '',
        email: emailMatch?.[1] || '',
      },
    };
  }

  // 5. Phone / Email / WhatsApp
  if (lower.startsWith('tel:')) {
    return {
      category: 'phone',
      status: 'safe',
      headline: 'Telephone Number',
      notes: [`Number: ${trimmed.slice(4)}`],
      canOpenExternal: true,
      externalUrl: trimmed,
    };
  }

  if (lower.startsWith('mailto:')) {
    return {
      category: 'email',
      status: 'safe',
      headline: 'Email Address Link',
      notes: [`Recipient: ${trimmed.slice(7).split('?')[0]}`],
      canOpenExternal: true,
      externalUrl: trimmed,
    };
  }

  // 6. HTTP / HTTPS URL inspection
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    try {
      const url = new URL(trimmed);
      const hostname = url.hostname.toLowerCase();
      const notes: string[] = [];
      let status: 'safe' | 'warning' | 'danger' = 'safe';

      if (hostname.includes('wa.me') || hostname.includes('whatsapp.com')) {
        return {
          category: 'whatsapp',
          status: 'safe',
          headline: 'WhatsApp Direct Link',
          notes: [`Destination: ${hostname}${url.pathname}`],
          canOpenExternal: true,
          externalUrl: trimmed,
        };
      }

      if (hostname.includes('maps.google.') || (hostname === 'www.google.com' && url.pathname.startsWith('/maps'))) {
        return {
          category: 'maps',
          status: 'safe',
          headline: 'Google Maps Location',
          notes: [`Coordinates / Place: ${url.search || url.pathname}`],
          canOpenExternal: true,
          externalUrl: trimmed,
        };
      }

      // Check dangerous file downloads
      if (DANGEROUS_EXTENSIONS.some((ext) => url.pathname.toLowerCase().endsWith(ext))) {
        status = 'danger';
        notes.push('Direct executable or APK download link detected. High risk of malware.');
      }

      // Check raw IP address host
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.startsWith('[')) {
        status = 'danger';
        notes.push(`Direct IP host (${hostname}) instead of verified domain name.`);
      }

      // Check punycode homograph domain
      if (hostname.includes('xn--')) {
        status = 'danger';
        notes.push('Internationalized punycode domain detected — verify for lookalike spoofing.');
      }

      // Check phishing keywords
      if (SUSPICIOUS_KEYWORDS.some((kw) => lower.includes(kw))) {
        status = 'danger';
        notes.push('URL matches common credential-harvesting or KYC phishing patterns.');
      }

      // Check URL shorteners
      if (SHORTENER_HOSTS.has(hostname)) {
        if (status === 'safe') status = 'warning';
        notes.push(`Shortened URL (${hostname}) hides the final destination.`);
      }

      // Check unencrypted HTTP
      if (url.protocol === 'http:') {
        if (status === 'safe') status = 'warning';
        notes.push('Unencrypted HTTP connection — do not enter passwords or payment details.');
      }

      if (notes.length === 0) {
        notes.push(`HTTPS domain verified: ${hostname}`);
      }

      return {
        category: 'url',
        status,
        headline:
          status === 'danger'
            ? 'Suspicious Destination Flagged'
            : status === 'warning'
              ? 'Caution: Unverified Link'
              : 'HTTPS Website Link',
        notes,
        canOpenExternal: status !== 'danger',
        externalUrl: trimmed,
        parsedMeta: { hostname },
      };
    } catch {
      return {
        category: 'url',
        status: 'warning',
        headline: 'Malformed URL Detected',
        notes: ['The scanned text starts with a URL prefix but could not be parsed cleanly.'],
        canOpenExternal: false,
      };
    }
  }

  // 7. 1D / Retail Barcode formats
  if (format !== 'QR_CODE') {
    return {
      category: 'barcode',
      status: 'safe',
      headline: `${format.replace(/_/g, ' ')} Barcode`,
      notes: [`Encoded Code: ${trimmed}`],
      canOpenExternal: false,
    };
  }

  return {
    category: 'text',
    status: 'safe',
    headline: 'Plain Text Content',
    notes: [`Character length: ${trimmed.length}`],
    canOpenExternal: false,
  };
}
