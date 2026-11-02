import { redirect } from 'next/navigation';

export default async function DashboardCatchAllPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug?: string[] }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const { slug } = await params;
    const resolvedSearchParams = await searchParams;
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(resolvedSearchParams)) {
        if (typeof value === 'string') {
            query.set(key, value);
        } else if (Array.isArray(value)) {
            value.forEach(v => query.append(key, v));
        }
    }
    const queryString = query.toString();

    const firstSegment = slug?.[0];
    let destination = '/thumbnail';
    if (firstSegment === 'keyword-generator' || firstSegment === 'keywords') {
        destination = '/keywords';
    } else if (firstSegment === 'styles') {
        destination = '/styles';
    } else if (firstSegment === 'title') {
        destination = '/title';
    } else if (firstSegment === 'library') {
        destination = '/library';
    } else if (firstSegment === 'uploads') {
        destination = '/uploads';
    }

    redirect(queryString ? `${destination}?${queryString}` : destination);
}

