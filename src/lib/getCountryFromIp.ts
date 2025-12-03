export async function getCountryFromIp(ip: string): Promise<string | null> {
    try {
        const IPINFO_API_TOKEN = process.env.IPINFO_API_TOKEN;

        if (!IPINFO_API_TOKEN) {
            console.error('IPINFO_API_TOKEN environment variable is not set. Geolocation will not work.');
            return null;
        }

        const res = await fetch(`https://api.ipinfo.io/lite/${ip}?token=${IPINFO_API_TOKEN}`, {
            headers: {
                'Accept': 'application/json',
            },
            cache: 'no-store',
        });

        const data = await res.json();

        if (res.ok) {
            return data.country_code;
        } else {
            console.error(`IPinfo API error: ${res.status} - ${data.error?.message || res.statusText}`);
            return null;
        }
    } catch (err) {
        console.error("Failed to detect country:", err);
        return null;
    }
}
