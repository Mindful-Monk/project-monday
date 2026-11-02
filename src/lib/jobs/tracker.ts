import { generationError } from '@/lib/humanizeError';
export type JobType = 'generate' | 'edit' | 'enhance';
export interface JobImage { url: string; compressedUrl?: string; category?: string[]; videoTitle?: string }
export interface JobError { message: string; canRetry: boolean; variant?: 'error' | 'warning' }
export interface JobState {
    jobId: string; type: JobType; startedAt: number;
    status: 'polling' | 'completed' | 'failed';
    result?: JobImage; error?: JobError; reconnecting?: boolean; acknowledged?: boolean;
}
export interface JobResponse { success: boolean; status: string; type?: string; image?: JobImage; error?: string }
interface Dependencies {
    check: (id: string, signal: AbortSignal) => Promise<JobResponse>;
    storage: () => Pick<Storage, 'getItem' | 'setItem'>;
    hidden: () => boolean;
    now?: () => number;
    schedule?: typeof setTimeout;
    cancel?: typeof clearTimeout;
}
export const EMPTY_JOBS: readonly JobState[] = [];
const MAX_AGE = 86400000;
const validType = (value: unknown): value is JobType => ['generate', 'edit', 'enhance'].includes(value as string);
const validId = (value: unknown): value is string => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

/** App-owned monitoring, independent of any mounted form or result card. */
export class JobTracker {
    private jobs: readonly JobState[] = EMPTY_JOBS;
    private userId: string | null = null;
    private connected = false;
    private epoch = 0;
    private listeners = new Set<() => void>();
    private timers = new Map<string, ReturnType<typeof setTimeout>>();
    private requests = new Map<string, AbortController>();
    private failures = new Map<string, number>();
    private now: () => number;
    private schedule: typeof setTimeout;
    private cancel: typeof clearTimeout;
    constructor(private deps: Dependencies) {
        this.now = deps.now ?? Date.now;
        // Native browser timers require the global receiver, even when stored on this tracker.
        this.schedule = deps.schedule ?? setTimeout.bind(globalThis);
        this.cancel = deps.cancel ?? clearTimeout.bind(globalThis);
    }
    getSnapshot = () => this.jobs;
    getUserId = () => this.userId;
    subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
    private key() { return `neamx:jobs:v1:${this.userId}`; }
    private publish(jobs: readonly JobState[]) {
        const active = jobs.filter(job => job.status === 'polling');
        this.jobs = [...active, ...jobs.filter(job => job.status !== 'polling').slice(-30)];
        if (this.userId) {
            try { this.deps.storage().setItem(this.key(), JSON.stringify(active.map(({ jobId, type, startedAt }) => ({ jobId, type, startedAt })))); } catch { /* Optional persistence. */ }
        }
        this.listeners.forEach(listener => listener());
    }
    connect(userId: string | null) {
        this.disconnect();
        const changed = userId !== this.userId;
        this.userId = userId;
        this.connected = Boolean(userId);
        if (changed) {
            const restored: JobState[] = [];
            if (userId) try {
                const raw = this.deps.storage().getItem(this.key());
                const saved: unknown = raw && raw.length < 20000 ? JSON.parse(raw) : [];
                if (Array.isArray(saved)) for (const item of saved.slice(0, 20)) {
                    if (!item || !validId(item.jobId) || !validType(item.type) || !Number.isFinite(item.startedAt)) continue;
                    if (item.startedAt > this.now() || this.now() - item.startedAt > MAX_AGE || restored.some(job => job.jobId === item.jobId)) continue;
                    restored.push({ jobId: item.jobId, type: item.type, startedAt: item.startedAt, status: 'polling' });
                }
            } catch { /* Ignore malformed/unavailable storage. */ }
            this.publish(restored);
        }
        if (this.connected) this.refresh();
    }
    disconnect() {
        this.connected = false; this.epoch++;
        this.timers.forEach(timer => this.cancel(timer)); this.timers.clear();
        this.requests.forEach(request => request.abort()); this.requests.clear(); this.failures.clear();
    }
    track(jobId: string, type: JobType, userId: string | null) {
        if (!this.connected || !userId || userId !== this.userId) throw new Error('Your session changed. Check your library for the result.');
        if (!validId(jobId) || !validType(type)) throw new Error('Invalid job reference. Check your library.');
        if (this.jobs.some(job => job.jobId === jobId)) return;
        if (this.jobs.filter(job => job.status === 'polling').length >= 20) throw new Error('Check your library for additional jobs.');
        this.publish([...this.jobs, { jobId, type, startedAt: this.now(), status: 'polling' }]);
        this.queue(jobId, 0);
    }
    acknowledge = (jobId: string) => { this.publish(this.jobs.map(job => job.jobId === jobId ? { ...job, acknowledged: true } : job)); };
    dismiss = (jobId: string) => { this.publish(this.jobs.filter(job => job.jobId !== jobId || job.status === 'polling')); };
    refresh = () => {
        this.jobs.filter(job => job.status === 'polling').forEach(job => {
            const timer = this.timers.get(job.jobId);
            if (timer !== undefined) this.cancel(timer);
            this.timers.delete(job.jobId); this.queue(job.jobId, 0);
        });
    };
    private queue(id: string, delay: number) {
        if (!this.connected || this.timers.has(id) || this.requests.has(id)) return;
        this.timers.set(id, this.schedule(() => { this.timers.delete(id); void this.poll(id); }, delay));
    }
    private patch(id: string, changes: Partial<JobState>) {
        if (changes.status && changes.status !== 'polling') this.failures.delete(id);
        this.publish(this.jobs.map(job => job.jobId === id ? { ...job, ...changes } : job));
    }
    private async poll(id: string) {
        const job = this.jobs.find(item => item.jobId === id);
        if (!this.connected || !job || job.status !== 'polling') return;
        if (this.now() - job.startedAt > MAX_AGE) {
            this.patch(id, { status: 'failed', error: { message: 'Tracking expired. Check your library before trying again.', canRetry: false } }); return;
        }
        const epoch = this.epoch, controller = new AbortController();
        this.requests.set(id, controller);
        let delay = this.deps.hidden() ? 15000 : 2500;
        try {
            const response = await this.deps.check(id, controller.signal);
            if (epoch !== this.epoch || controller.signal.aborted) return;
            if (!response.success || !['queued', 'processing', 'completed', 'failed'].includes(response.status)) throw new Error('Invalid status response');
            if (response.type !== job.type) {
                this.patch(id, { status: 'failed', error: { message: 'Job type could not be verified. Check your library.', canRetry: false } }); return;
            }
            this.failures.delete(id);
            if (response.status === 'completed') this.patch(id, { status: 'completed', result: response.image, reconnecting: false });
            else if (response.status === 'failed') this.patch(id, { status: 'failed', reconnecting: false, error: generationError(response.error || 'Job failed. Please try again.') });
            else if (job.reconnecting) this.patch(id, { reconnecting: false });
        } catch (error) {
            if (epoch !== this.epoch || controller.signal.aborted) return;
            const status = (error as { status?: number }).status;
            if ([401, 403, 404].includes(status ?? 0)) this.patch(id, { status: 'failed', reconnecting: false, error: { message: 'Job no longer accessible. Check your account and library.', canRetry: false } });
            else {
                const count = (this.failures.get(id) ?? 0) + 1; this.failures.set(id, count);
                delay = Math.max(delay, Math.min(30000, 2500 * 2 ** Math.min(count, 4)));
                if (!job.reconnecting) this.patch(id, { reconnecting: true });
            }
        } finally {
            if (epoch === this.epoch) {
                this.requests.delete(id);
                if (this.jobs.find(job => job.jobId === id)?.status === 'polling') this.queue(id, delay);
            }
        }
    }
}
