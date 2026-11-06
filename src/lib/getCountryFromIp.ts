import { isIP } from 'node:net';

export async function getCountryFromIp(ip: string): Promise<string | null> {
    ip = ip.trim();
    if (!isIP(ip)) return null;
    try {
        const IPINFO_API_TOKEN = process.env.IPINFO_API_TOKEN;

        if (!IPINFO_API_TOKEN) {
            console.error('IPINFO_API_TOKEN environment variable is not set. Geolocation will not work.');
            return null;
        }

        const res = await fetch(`https://api.ipinfo.io/lite/${encodeURIComponent(ip)}?token=${encodeURIComponent(IPINFO_API_TOKEN)}`, {
            headers: {
                'Accept': 'application/json',
            },
            cache: 'no-store',
            signal: AbortSignal.timeout(5000),
        });

        const data = await res.json();

        if (res.ok) {
            return typeof data.country_code === 'string' && /^[A-Z]{2}$/.test(data.country_code) ? data.country_code : null;
        } else {
            console.error(`IPinfo API error: ${res.status} - ${data.error?.message || res.statusText}`);
            return null;
        }
    } catch {
        // Fetch errors can contain the URL, including the private API token.
        console.error('Failed to detect country.');
        return null;
    }
}
