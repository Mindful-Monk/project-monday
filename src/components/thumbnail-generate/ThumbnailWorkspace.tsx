'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ImagePlus, MousePointer2, Pencil, UploadCloud, X } from 'lucide-react';
import { useSearchParams, useRouter } from 'next/navigation';
import studio from '@/components/thumbnail-generate/StudioComposer.module.css';
import { useToast } from '@/context/ToastContext';
import { formSchema, type FormData } from '@/lib/api/thumbnailGenerateApi';
import { appendWorkspaceResult, cleanVideoTitle, snapshotGenerationDraft, withUploadedGenerationImages, workspaceSource, type WorkspaceMode, type WorkspaceResult, type WorkspaceSource } from '@/lib/thumbnailWorkspace';
import { getCreditCost } from '@/hooks/useCreditCalculation';
import { generationError } from '@/lib/humanizeError';
import { useImageGeneration } from '@/hooks/useImageGeneration';
import { useEditJob } from '@/hooks/useEditJob';
import { useUploadDraft } from '@/hooks/useUploadDraft';
import { useImageDrop } from '@/hooks/useImageDrop';
import { InsufficientCreditsMessage } from '@/components/InsufficientCreditsMessage';
import { SubscriptionExpiredMessage } from '@/components/SubscriptionExpiredMessage';
import type { InputMode } from '@/components/thumbnail-generate/InputModeSelector';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import WorkspaceResults from '@/components/thumbnail-generate/WorkspaceResults';
import ModeTransition from '@/components/thumbnail-generate/ModeTransition';
import GenerationSourceSelect from '@/components/thumbnail-generate/GenerationSourceSelect';
import ImageInspiration from '@/components/thumbnail-generate/ImageInspiration';
import { ImageComposerSkeleton } from '@/components/thumbnail-generate/ImageWorkspaceSkeleton';
import { useProjectWorkspace } from '@/hooks/useProjectWorkspace';
import { type ProjectPage, type SavedProjectEntry, type ProjectDraft } from '@/lib/api/projects';
import { useProjectNavigation } from '@/context/ProjectNavigationContext';
import { useEditDocument } from '@/hooks/useEditDocument';
import { pendingUpload } from '@/lib/api/uploads';
import { IMAGE_MODELS, DEFAULT_IMAGE_MODEL_ID, getImageCreditCost, getImageModel, isSupportedImageQuality, isSupportedImageResolution } from '@/lib/imageModels';
import { buildEditPrompt, EMPTY_EDIT_DOCUMENT, hasEditGuide, hasEditRequest, type EditAction, type EditDocument, type InlineEditOptions } from '@/lib/editDocument';
import { addCredits, toCreditUnits } from '@/lib/credits';

const loadingInput = () => <LoadingSkeleton variant="composer" label="Loading tools…" />;
const ThumbnailGenerateInputs = dynamic(() => import('@/components/thumbnail-generate/GenerateInputs'), { loading: loadingInput });
const ImageGenerateInputs = dynamic(() => import('@/components/thumbnail-generate/GenerateInputs'), { loading: ImageComposerSkeleton });
const ImageModeInputs = dynamic(() => import('@/components/thumbnail-generate/ImageModeInputs'), { loading: loadingInput });
const ExploreImages = dynamic(() => import('@/components/ExploreImages'), { loading: () => null });
const InlineUpgradeWall = dynamic(() => import('@/components/InlineUpgradeWall').then(mod => mod.InlineUpgradeWall), { loading: () => <LoadingSkeleton variant="editor" label="Loading preview…" /> });
const modes = [
    { id: 'generate', label: 'Generate', icon: ImagePlus },
    { id: 'edit', label: 'Edit', icon: Pencil },
] as const;
const defaults: FormData = { videoTitle: '', inputMode: 'videoTitle', includeText: 'auto', textOnThumbnail: '', includePerson: 'auto', style: '', aspectRatio: '16:9', customInstructions: '', modelVersion: 'V4' };

export default function ThumbnailWorkspace({ initial, onCreated, kind = 'thumbnail' }: { initial?: ProjectPage; onCreated: (id: string) => void; kind?: 'thumbnail' | 'image' }) {
    const generalImage = kind === 'image';
    const GenerateInputs = generalImage ? ImageGenerateInputs : ThumbnailGenerateInputs;
    const imageCatalog = { models: IMAGE_MODELS };
    const generationDefaults = generalImage ? { ...defaults, inputMode: 'prompt' as const, modelVersion: DEFAULT_IMAGE_MODEL_ID, aspectRatio: '1:1', quality: getImageModel(DEFAULT_IMAGE_MODEL_ID)?.quality, resolution: getImageModel(DEFAULT_IMAGE_MODEL_ID)?.resolution } : defaults;
    const { data: session, status, update } = useSession();
    const toast = useToast();
    const [mode, setMode] = useState<WorkspaceMode>(initial?.project.draft?.mode || 'generate');
    const { navigating } = useProjectNavigation();
    const reduceMotion = useReducedMotion();
    const composer = useRef<HTMLElement>(null);
    const [reuseRequest, setReuseRequest] = useState(0);
    const handledReuseRequest = useRef(0);
    const generationRun = useRef(false);
    const [freePreview, setFreePreview] = useState<'idle' | 'loading' | 'ready'>('idle');
    const [previewTitle, setPreviewTitle] = useState('');
    const [previewAspectRatio, setPreviewAspectRatio] = useState('16:9');
    const previewRun = useRef(false);
    const previewAnchor = useRef<HTMLDivElement>(null);
    const previewEligible = !generalImage && status === 'authenticated' && (session?.user.subscriptionPlan || 'Free') === 'Free' && session?.user.subscriptionStatus !== 'expired' && addCredits(session?.user.credits || 0, session?.user.subscriptionCredits || 0) <= 0;
    const showingPreview = previewEligible && mode === 'generate' && freePreview !== 'idle';
    const previewLoading = showingPreview && freePreview === 'loading';
    const [results, setResults] = useState<WorkspaceResult[]>(initial?.entries.filter(entry => entry.status === 'completed') || []);
    const [showCredits, setShowCredits] = useState(false);
    const [requiredCredits, setRequiredCredits] = useState<number>();
    const [showExpired, setShowExpired] = useState(false);
    const [preparationError, setPreparationError] = useState<{ mode: WorkspaceMode; message: string } | null>(null);
    const [preparing, setPreparing] = useState<WorkspaceMode | null>(null);
    const [dismissedFailures, setDismissedFailures] = useState<Set<string>>(() => new Set());
    const preparingRef = useRef(false);
    const form = useForm<FormData>({ resolver: zodResolver(formSchema), defaultValues: initial?.project.draft?.generate || generationDefaults });
    const watchedDraft = useWatch({ control: form.control }) as FormData;
    const inputMode = useWatch({ control: form.control, name: 'inputMode' }) || 'videoTitle';
    const modelVersion = useWatch({ control: form.control, name: 'modelVersion' });
    const quality = useWatch({ control: form.control, name: 'quality' });
    const resolution = useWatch({ control: form.control, name: 'resolution' });
    useEffect(() => {
        if (!generalImage) return;
        const selected = imageCatalog.models.find(model => model.id === modelVersion);
        if (selected && !selected.aspectRatios.includes(form.getValues('aspectRatio'))) form.setValue('aspectRatio', selected.aspectRatios[0] || '1:1');
        const nextQuality = quality && selected?.qualityOptions.includes(quality) ? quality : selected?.quality;
        if (quality !== nextQuality) form.setValue('quality', nextQuality, { shouldValidate: true });
        const nextResolution = selected && resolution && isSupportedImageResolution(selected, resolution) ? resolution : selected?.resolution;
        if (resolution !== nextResolution) form.setValue('resolution', nextResolution, { shouldValidate: true });
    }, [imageCatalog.models, modelVersion, quality, resolution, generalImage, form]);
    const [editImageError, setEditImageError] = useState<string | null>(null);
    const [editPrompt, setEditPrompt] = useState(initial?.project.draft?.edit.prompt || '');
    const [editAspectRatio, setEditAspectRatio] = useState<string>(initial?.project.draft?.edit.aspectRatio || '16:9');
    const [inlineEditId, setInlineEditId] = useState<string>();
    const [inlinePreparing, setInlinePreparing] = useState(false);
    const [inlinePrepareError, setInlinePrepareError] = useState<string | null>(null);
    const editDraft = useUploadDraft(7, toast.showError);
    const editDocument = useEditDocument(initial?.project.draft?.edit.markup);
    useEffect(() => { if (initial?.project.draft?.edit.images) editDraft.restore(initial.project.draft.edit.images); }, [initial, editDraft.restore]);
    const generationMeta = useRef<{ id?: string; title: string; aspectRatio: string; draft?: FormData; parentId?: string; sourceImage?: WorkspaceSource }>({ title: '', aspectRatio: '16:9' });
    const editMeta = useRef({ id: '', title: '', aspectRatio: '16:9' });
    const inlineEditMeta = useRef<{ id: string; source: WorkspaceResult; prompt: string; title: string; aspectRatio: string } | null>(null);
    const inlineEditRun = useRef(false);
    const freshTitleIds = useRef(new Set<string>());
    const resultSequence = useRef(Math.max(0, ...(initial?.entries.map(entry => entry.sequence || 0) || [])));
    const mergeEntries = useCallback((entries: SavedProjectEntry[]) => {
        resultSequence.current = Math.max(resultSequence.current, ...entries.map(entry => entry.sequence || 0));
        setResults(previous => {
            const merged = new Map(previous.map(entry => [entry.id, entry]));
            entries.filter(entry => entry.status === 'completed').forEach(entry => merged.set(entry.id, entry));
            return [...merged.values()].sort((a, b) => (a.sequence || 0) - (b.sequence || 0));
        });
    }, []);
    const project = useProjectWorkspace({ initial, kind, draft: { mode, generate: { ...generationDefaults, ...watchedDraft }, edit: { prompt: editPrompt, aspectRatio: editAspectRatio, images: editDraft.images, markup: editDocument.document.elements.length || editDocument.document.removeBackground || editDocument.document.resize || editDocument.document.brushSize ? editDocument.document : undefined } } as ProjectDraft, onCreated, onEntries: mergeEntries, onError: toast.showError });

    const addResult = useCallback((result: Omit<WorkspaceResult, 'id'> & { id?: string }) => {
        const queuedSequence = project.entries.find(entry => entry.id === result.id)?.sequence;
        const sequence = queuedSequence || result.sequence || resultSequence.current + 1;
        resultSequence.current = Math.max(resultSequence.current, sequence);
        const entry = { ...result, id: result.id || crypto.randomUUID(), sequence };
        setResults(previous => appendWorkspaceResult(previous, entry));
    }, [project.entries]);
    const generate = useImageGeneration({
        onSubmitted: images => {
            const meta = generationMeta.current;
            if (meta.draft) meta.draft = withUploadedGenerationImages(meta.draft, images);
        },
        onSuccess: (_data, url, compressedUrl, aiTitle) => {
            const meta = generationMeta.current;
            generationRun.current = false;
            addResult({ id: meta.id, type: 'generate', url, compressedUrl, title: cleanVideoTitle(aiTitle) || meta.title || (generalImage ? 'Generated image' : 'Generated thumbnail'), aiTitle: Boolean(cleanVideoTitle(aiTitle)), aspectRatio: meta.aspectRatio, generationDraft: meta.draft, parentId: meta.parentId, sourceImage: meta.sourceImage });
            void project.refresh().catch(() => {});
        },
        onError: message => { generationRun.current = false; toast.showError(message); }, updateSession: update, showSuccessToast: toast.showSuccess,
    });
    const edit = useEditJob({
        onSuccess: (url, _prompt, compressedUrl) => {
            addResult({ type: 'edit', url, compressedUrl: compressedUrl || url, ...editMeta.current });
            void project.refresh().catch(() => {});
            toast.showSuccess('Image edited successfully!');
        }, onError: toast.showError,
    });
    const inlineEdit = useEditJob({
        onSuccess: (url, _prompt, compressedUrl) => {
            inlineEditRun.current = false;
            const meta = inlineEditMeta.current;
            if (meta) {
                const parent = meta.source;
                addResult({ id: meta.id, type: 'edit', url, compressedUrl: compressedUrl || url, title: meta.title, aiTitle: false, aspectRatio: meta.aspectRatio, parentId: parent.id, sourceImage: workspaceSource(parent), editPrompt: meta.prompt });
            }
            void project.refresh().catch(() => {});
            toast.showSuccess('Image edited successfully!');
        }, onError: message => { inlineEditRun.current = false; toast.showError(message); },
    });
    const isBusy = previewLoading || generate.isLoading || edit.isLoading || inlineEdit.isLoading || inlinePreparing || Boolean(preparing);
    const uploadBusy = edit.isLoading || preparing === 'edit';
    const uploadFull = editDraft.images.length >= 7;
    const imageDrop = useImageDrop({
        mode,
        disabled: mode === 'generate' || uploadBusy || uploadFull,
        onFiles: files => {
            if (mode === 'edit') { setEditImageError(null); if (!editDraft.images.length) editDocument.reset(); editDraft.add(files); }
        },
    });

    const searchParams = useSearchParams();
    const router = useRouter();
    useEffect(() => {
        if (generalImage) return;
        const styleId = searchParams.get('styleId');
        if (!styleId) return;
        form.setValue('style', styleId);
        form.setValue('styleName', searchParams.get('styleName') || undefined);
        form.setValue('styleImages', searchParams.get('styleImages')?.split(',').filter(Boolean));
        form.setValue('styleDescription', searchParams.get('styleDescription') || undefined);
        const params = new URLSearchParams(searchParams.toString());
        ['styleId', 'styleName', 'styleImages', 'styleDescription'].forEach(key => params.delete(key));
        router.replace(`/thumbnail${params.size ? `?${params}` : ''}`, { scroll: false });
    }, [searchParams, form, router, generalImage]);
    useEffect(() => { if (!generate.isLoading && preparing !== 'generate') generationRun.current = false; }, [generate.isLoading, preparing]);
    useEffect(() => {
        if (!previewEligible || mode !== 'generate') { previewRun.current = false; setFreePreview('idle'); return; }
        if (freePreview !== 'loading') return;
        const timer = setTimeout(() => { previewRun.current = false; setFreePreview('ready'); }, 2500);
        const frame = requestAnimationFrame(() => previewAnchor.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }));
        return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
    }, [previewEligible, mode, freePreview, reduceMotion]);
    useEffect(() => {
        if (!reuseRequest || handledReuseRequest.current === reuseRequest || mode !== 'generate') return;
        const frame = requestAnimationFrame(() => {
            handledReuseRequest.current = reuseRequest;
            composer.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            composer.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>('textarea,input[type="url"]')?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [reuseRequest, mode, reduceMotion]);

    const canSubmit = useCallback((cost: number, type: WorkspaceMode) => {
        if (status !== 'authenticated') return false;
        if (cost > 0 && session?.user.subscriptionStatus === 'expired') { setShowExpired(true); return false; }
        if (toCreditUnits(addCredits(session?.user.credits || 0, session?.user.subscriptionCredits || 0)) < toCreditUnits(cost)) { setRequiredCredits(cost); setShowCredits(true); return false; }
        return true;
    }, [status, session]);
    async function submitGenerate(values: FormData, parentId?: string) {
        if (generate.isLoading || preparingRef.current || generationRun.current || previewRun.current) return;
        const checked = formSchema.safeParse(values);
        if (!checked.success) { toast.showError(checked.error.issues[0]?.message || 'Review your image settings.'); return; }
        const selectedModel = generalImage ? imageCatalog.models.find(model => model.id === checked.data.modelVersion) : undefined;
        if (generalImage && (!selectedModel || selectedModel.unavailableReason || selectedModel.credits === null)) { toast.showError('Choose an available image model and try again.'); return; }
        // Older saved recipes may still contain the retired Auto choice.
        if (selectedModel && checked.data.quality === 'auto') checked.data.quality = selectedModel.quality;
        if (selectedModel && !isSupportedImageQuality(selectedModel, checked.data.quality)) { toast.showError('Choose a quality supported by this model.'); return; }
        if (selectedModel) checked.data.quality ??= selectedModel.quality;
        if (selectedModel && !isSupportedImageResolution(selectedModel, checked.data.resolution)) { toast.showError('Choose a resolution supported by this model.'); return; }
        if (selectedModel) checked.data.resolution ??= selectedModel.resolution;
        if (selectedModel && ((checked.data.referenceImages?.length || 0) < selectedModel.minReferences || (checked.data.referenceImages?.length || 0) > selectedModel.maxReferences)) { toast.showError(`This model needs ${selectedModel.minReferences}–${selectedModel.maxReferences} attached images.`); return; }
        const cost = selectedModel ? getImageCreditCost(selectedModel, checked.data.quality, checked.data.resolution) : Number(getCreditCost(checked.data));
        if (generalImage) { checked.data.imageCredits = cost; checked.data.customInstructions = ''; }
        if (previewEligible) {
            previewRun.current = true; setShowCredits(false); generate.resetError();
            setPreviewTitle(cleanVideoTitle(checked.data.videoTitle)); setPreviewAspectRatio(checked.data.aspectRatio); setFreePreview('loading');
            return;
        }
        if (!canSubmit(cost, 'generate')) return;
        setDismissedFailures(previous => new Set([...previous, ...project.entries.filter(entry => entry.type === 'generate' && entry.status === 'failed').map(entry => entry.id)]));
        generate.resetError(); setPreparationError(null);
        const parent = parentId ? results.find(result => result.id === parentId) : undefined;
        const entryId = crypto.randomUUID();
        freshTitleIds.current.add(entryId);
        generationMeta.current = { id: entryId, title: cleanVideoTitle(checked.data.videoTitle), aspectRatio: checked.data.aspectRatio, draft: snapshotGenerationDraft(checked.data), parentId, sourceImage: parent ? workspaceSource(parent) : undefined };
        generationRun.current = true; preparingRef.current = true; setPreparing('generate');
        try {
            const context = await project.prepare(snapshotGenerationDraft(checked.data));
            const draft = context.generationDraft!;
            const data = snapshotGenerationDraft(draft);
            if (data.inputMode === 'videoLink') {
                const response = await fetch('/api/fetchYoutubeTitle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: data.videoTitle.trim() }) });
                const json = await response.json();
                if (!response.ok || !json.success || typeof json.title !== 'string' || typeof json.thumbnailUrl !== 'string') throw new Error(json.message || 'Failed to fetch video info');
                if ((data.referenceImages?.length || 0) >= 5) throw new Error('Leave one reference slot available for the YouTube thumbnail.');
                data.videoTitle = json.title;
                data.referenceImages = [...(data.referenceImages || []), json.thumbnailUrl];
                data.customInstructions = `${data.customInstructions || ''}\nThe last reference is the current YouTube thumbnail. Create a more eye-catching alternative.`.trim();
            }
            if (!canSubmit(cost, 'generate')) { generationRun.current = false; return; }
            generationMeta.current = { id: entryId, title: cleanVideoTitle(data.videoTitle), aspectRatio: data.aspectRatio, draft, parentId, sourceImage: parent ? workspaceSource(parent) : undefined };
            generate.resetError(); await generate.submitGeneration(data, { ...context, entryId, parentId });
            void project.refresh().catch(() => {});
        } catch (error) {
            generationRun.current = false;
            const message = error instanceof Error ? error.message : 'Could not prepare this image. Please try again.';
            setPreparationError({ mode: 'generate', message }); toast.showError(message);
        }
        finally { preparingRef.current = false; setPreparing(null); }
    }
    function reusePrompt(result: WorkspaceResult) {
        if (!result.generationDraft) return;
        form.reset(snapshotGenerationDraft(result.generationDraft));
        setMode('generate');
        setReuseRequest(value => value + 1);
    }
    async function submitEdit(markup?: EditDocument, action?: EditAction) {
        if (edit.isLoading || preparingRef.current || !canSubmit(1, 'edit')) return;
        if (!editDraft.images.length) { setEditImageError('Upload an image to edit.'); return; }
        const document = action === 'remove-background' ? { elements: [], removeBackground: true } : markup || editDocument.document;
        const inputPrompt = action === 'remove-background' ? '' : editPrompt;
        if (!hasEditRequest(document, inputPrompt) && editAspectRatio === '16:9') return;
        if (hasEditGuide(document) && editDraft.images.length >= 7) { setEditImageError('Use up to five references with markup. Remove a reference to continue.'); return; }
        setEditImageError(null);
        setDismissedFailures(previous => new Set([...previous, ...project.entries.filter(entry => entry.type === 'edit' && entry.status === 'failed').map(entry => entry.id)]));
        edit.resetError(); setPreparationError(null);
        preparingRef.current = true; setPreparing('edit');
        const prompt = buildEditPrompt(inputPrompt, document, editAspectRatio), aspectRatio = editAspectRatio;
        const displayTitle = cleanVideoTitle(inputPrompt) || (document.removeBackground ? 'Background removed' : document.resize || aspectRatio !== '16:9' ? 'Resized image' : 'Edited image');
        const entryId = crypto.randomUUID();
        editMeta.current = { id: entryId, title: displayTitle, aspectRatio };
        try {
            const context = await project.prepare(undefined, document);
            const images = action === 'remove-background' ? context.editImages.slice(0, 1) : [...context.editImages];
            if (hasEditGuide(document)) {
                const { renderEditGuide } = await import('@/lib/renderEditGuide');
                images.push(await project.uploadEditGuide(await renderEditGuide(context.projectId, document, context.editImages[0])));
            }
            if (images.some(image => !image)) throw new Error('Could not read an uploaded image. Please upload it again.');
            await edit.submitEdit(prompt, images, undefined, aspectRatio, { projectId: context.projectId, entryId }, { transparentBackground: document.removeBackground, displayTitle });
            void project.refresh().catch(() => {});
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Could not prepare images. Please try again.';
            setPreparationError({ mode: 'edit', message }); toast.showError(message);
        }
        finally { preparingRef.current = false; setPreparing(null); }
    }
    const editResult = useCallback(async (result: WorkspaceResult, input: string, options?: InlineEditOptions) => {
        if (inlineEdit.isLoading || inlineEditRun.current || !canSubmit(1, 'edit')) return;
        const backgroundOnly = options?.action === 'remove-background';
        const document = backgroundOnly ? { elements: [], removeBackground: true } : options?.document || EMPTY_EDIT_DOCUMENT;
        const aspectRatio = backgroundOnly ? result.aspectRatio : options?.aspectRatio || result.aspectRatio;
        const inputPrompt = backgroundOnly ? '' : input.trim();
        if (!hasEditRequest(document, inputPrompt) && aspectRatio === result.aspectRatio) return;
        const references = backgroundOnly ? [] : [...(options?.references || [])];
        if (references.length > 6 || (hasEditGuide(document) && references.length > 5)) { setInlineEditId(result.id); setInlinePrepareError('Use up to five references with markup, or six without markup.'); return; }
        inlineEditRun.current = true;
        const entryId = crypto.randomUUID();
        const prompt = buildEditPrompt(inputPrompt, document, aspectRatio, result.aspectRatio);
        const title = cleanVideoTitle(inputPrompt) || (document.removeBackground ? 'Background removed' : document.resize || aspectRatio !== result.aspectRatio ? 'Resized image' : 'Edited image');
        inlineEditMeta.current = { id: entryId, source: result, prompt: inputPrompt || (backgroundOnly ? 'Remove background' : aspectRatio !== result.aspectRatio || document.resize ? `Resize to ${aspectRatio}` : 'Edit marked areas'), title, aspectRatio };
        setInlineEditId(result.id); setInlinePrepareError(null); setInlinePreparing(true); inlineEdit.resetError();
        try {
            const resolvedReferences = await Promise.all(references.map(image => {
                const upload = pendingUpload(image, session?.user.id);
                return upload ? upload.then(asset => asset.url) : image;
            }));
            const context = await project.prepare(undefined, undefined, [result.url, ...resolvedReferences]);
            const images = [...context.editImages];
            if (hasEditGuide(document)) {
                const { renderEditGuide } = await import('@/lib/renderEditGuide');
                images.push(await project.uploadEditGuide(await renderEditGuide(context.projectId, document, result.url)));
            }
            if (!images.length || images.some(image => !image)) throw new Error('Could not prepare the image. Please try again.');
            await inlineEdit.submitEdit(prompt, images, undefined, aspectRatio, { projectId: context.projectId, entryId, parentId: result.id }, { transparentBackground: document.removeBackground, displayTitle: title });
            void project.refresh().catch(() => {});
        } catch (error) {
            inlineEditRun.current = false;
            const message = error instanceof Error ? error.message : 'Could not prepare this edit.';
            setInlinePrepareError(message); toast.showError(message);
        } finally { setInlinePreparing(false); }
    }, [inlineEdit.isLoading, inlineEdit.resetError, inlineEdit.submitEdit, canSubmit, project.prepare, project.uploadEditGuide, project.refresh, session?.user.id, toast]);
    const pending = [
        { name: 'Editing uploaded image', active: edit.isLoading || preparing === 'edit' },
        { name: generalImage ? 'Editing image' : 'Editing thumbnail', active: inlineEdit.isLoading || inlinePreparing },
    ].filter(job => job.active);
    const latestEntry = project.entries.filter(entry => entry.type === mode).reduce<SavedProjectEntry | undefined>((latest, entry) => !latest || (entry.sequence || 0) > (latest.sequence || 0) ? entry : latest, undefined);
    const savedFailure = latestEntry?.status === 'failed' && !dismissedFailures.has(latestEntry.id) && !(mode === 'edit' && latestEntry.parentId) && !results.some(result => result.type === mode && (result.sequence || 0) > (latestEntry.sequence || 0)) ? latestEntry : undefined;
    const job = mode === 'edit' ? edit : generate;
    const preparationMessage = preparationError?.mode === mode ? preparationError.message : '';
    const errorMessage = job.errorInfo?.message || preparationMessage || (savedFailure?.error ? generationError(savedFailure.error).message : '') || (savedFailure ? 'This request failed. Please try again.' : '');
    const warning = (job.errorInfo || generationError(errorMessage)).variant === 'warning';
    const feedback = errorMessage && !job.isLoading && preparing !== mode ? <div role="alert" className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${warning ? 'border-amber-400/15 bg-amber-400/[0.05] text-amber-200/90' : 'border-red-400/15 bg-red-400/[0.05] text-red-200/90'}`}>
        <AlertCircle size={15} className="mt-0.5 shrink-0 opacity-80" aria-hidden="true" />
        <div className="min-w-0 flex-1"><p className="font-medium">{mode === 'edit' ? 'Couldn’t edit image' : generalImage ? 'Couldn’t generate image' : 'Couldn’t generate thumbnail'}</p><p className="mt-1 break-words leading-relaxed text-white/60">{errorMessage}</p></div>
        <button type="button" aria-label="Dismiss error" className="shrink-0 rounded-md p-1 text-white/45 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-pink-400" onClick={() => { job.resetError(); setPreparationError(null); if (savedFailure) setDismissedFailures(previous => new Set([...previous, savedFailure.id])); }}><X size={14} aria-hidden="true" /></button>
    </div> : undefined;
    const emptyProject = !results.length && !project.entries.some(entry => entry.status === 'queued' || entry.status === 'processing' || entry.status === 'completed');
    const generationBusy = generate.isLoading || preparing === 'generate';
    const imageLanding = generalImage && emptyProject && !showingPreview && !generationBusy && !pending.length;

    return <>
            <div data-image-landing={imageLanding || undefined} className={`relative mx-auto max-w-[820px] px-4 pb-20 sm:px-8 ${!emptyProject || showingPreview || generationBusy || pending.length ? 'pt-8 sm:pt-10' : ''} ${studio.workspaceFlow} ${generalImage ? studio.imageWorkspace : ''}`}>
                <LayoutGroup>
                    <AnimatePresence initial={false} mode="popLayout">
                    {emptyProject && !showingPreview && !generationBusy && !pending.length && <motion.div key="workspace-hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .2 }} className={generalImage ? studio.imageHeroWrap : "text-center mt-12 md:mt-20 mb-8 md:mb-12 flex flex-col items-center"}>
                        {generalImage ? <div className="w-full" inert={navigating}><ImageInspiration /></div> : <h1 className={studio.heroTitle}>
                            <span>AI</span>{' '}
                            <span className={studio.heroThumbnail}>
                                <span className={studio.heroThumbnailText}>{generalImage ? 'Image' : 'Thumbnail'}</span>
                                <span aria-hidden="true" className={studio.heroSelection}>
                                    <span /><span /><span /><span />
                                </span>
                                <MousePointer2 aria-hidden="true" className={studio.heroCursor} />
                            </span>{' '}
                            <span>Maker</span>
                        </h1>}
                    </motion.div>}
                    </AnimatePresence>
                    <WorkspaceResults generalImage={generalImage} results={results} animateTitleIds={freshTitleIds.current} pendingEntries={project.entries.filter(entry => entry.status === 'queued' || entry.status === 'processing')} hasEarlier={project.hasEarlier} loadingEarlier={project.loadingEarlier} onLoadEarlier={project.loadEarlier} editingId={inlineEditId} isEditing={inlineEdit.isLoading || inlinePreparing} preparingEdit={inlinePreparing} userPlan={session?.user.subscriptionPlan} editError={inlinePrepareError ? { message: inlinePrepareError, canRetry: true, variant: 'error' } : inlineEdit.errorInfo} onDismissEditError={() => { setInlinePrepareError(null); inlineEdit.resetError(); }}
                        onEdit={editResult} generationBusy={previewLoading || generationBusy}
                        onReusePrompt={reusePrompt} onRegenerate={result => { if (result.generationDraft) void submitGenerate(snapshotGenerationDraft(result.generationDraft), result.id); }}
                        pendingEdit={(preparing === 'edit' || edit.isLoading) && editMeta.current.id ? { ...editMeta.current, progress: edit.isLoading ? edit.progress : 0, type: 'edit' } : undefined}
                        pendingInlineEdit={(inlinePreparing || inlineEdit.isLoading) && inlineEditMeta.current ? { id: inlineEditMeta.current.id, title: inlineEditMeta.current.title, aspectRatio: inlineEditMeta.current.aspectRatio, progress: inlineEdit.isLoading ? inlineEdit.progress : 0, type: 'edit' } : undefined}
                        generating={generationBusy && generationMeta.current.id ? { id: generationMeta.current.id, title: generationMeta.current.title, aspectRatio: generationMeta.current.aspectRatio, progress: generate.isLoading ? generate.progress : 0 } : undefined} />
                    {showingPreview && <div ref={previewAnchor} className="scroll-mt-20">
                        <InlineUpgradeWall isVisible isMockLoading={previewLoading} prompt={previewTitle} aspectRatio={previewAspectRatio} />
                    </div>}
                    {pending.length > 0 && <p role="status" className="sr-only">{pending.map(job => job.name).join(', ')}…</p>}
                    {/* This card keeps its DOM position. Results grow above it; mode drafts live here. */}
                    <motion.section ref={composer} inert={navigating} layout="position" transition={{ layout: { duration: reduceMotion ? 0 : .4, ease: [.22, 1, .36, 1] } }} aria-label="Create a new result" className={`${studio.card} ${generalImage ? studio.imageComposer : ''}`} data-dragging={mode !== 'generate' && imageDrop.hovering || undefined} {...(mode === 'generate' ? {} : imageDrop.handlers)}>
                        <div className={studio.cardHeader}>
                            <div className={studio.modeGroup} role="group" aria-label="Input mode">
                                {modes.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={studio.modeButton}><Icon aria-hidden="true" />{label}</button>)}
                            </div>
                            {mode === 'generate' && !generalImage && <GenerationSourceSelect value={inputMode} disabled={modelVersion === 'V3'} onChange={(value: InputMode) => form.setValue('inputMode', value)} />}
                        </div>
                        <ModeTransition mode={mode}>
                            {mode === 'generate' && <GenerateInputs imageCatalog={imageCatalog} generalImage={generalImage} form={form} feedback={feedback} userPlan={session?.user.subscriptionPlan} inputMode={inputMode} modelVersion={modelVersion} onModelVersionChange={(value: string) => { form.setValue('modelVersion', value); if (value === 'V3') form.setValue('inputMode', 'videoTitle'); }} isLoading={generationBusy || previewLoading} linkLoading={preparing === 'generate' && inputMode === 'videoLink'} onSubmit={values => submitGenerate(values)} />}
                            {mode === 'edit' && <ImageModeInputs mode="edit" feedback={feedback} images={editDraft.images} onSelectSaved={editDraft.addSaved} editor={editDocument} onAdd={files => { setEditImageError(null); if (!editDraft.images.length) editDocument.reset(); editDraft.add(files); }} onRemove={index => { if (index === 0) editDocument.reset(); editDraft.remove(index); }} imageError={editDraft.error || editImageError} isLoading={edit.isLoading} isPreparing={preparing === 'edit'} prompt={editPrompt} onPromptChange={setEditPrompt} aspectRatio={editAspectRatio} onAspectRatioChange={setEditAspectRatio} userPlan={session?.user.subscriptionPlan} onSubmit={submitEdit} />}
                        </ModeTransition>
                        {mode !== 'generate' && imageDrop.hovering && <div role="status" className={studio.cardDropOverlay}>
                            <span className={studio.cardDropIcon}><UploadCloud aria-hidden="true" /></span>
                            <p>{uploadBusy ? 'An image is being processed' : uploadFull ? 'Remove an image to replace it' : editDraft.images.length ? 'Drop to add a reference' : 'Drop an image to edit'}</p>
                            <span>{uploadBusy ? 'You can add images when it finishes.' : uploadFull ? 'Your current images stay in place.' : 'JPG, PNG or WebP · up to 10 MB each'}</span>
                        </div>}
                    </motion.section>
                </LayoutGroup>
                <div aria-live="polite" className="h-5 px-2 text-right text-xs text-white/60">{project.saveState === 'error' ? <button type="button" className="text-red-300/80 hover:text-red-200" onClick={() => void project.save().catch(error => toast.showError(error.message))}>Changes not saved · Retry</button> : null}</div>
            </div>
            {!generalImage && emptyProject && !isBusy && !showingPreview && <section aria-label="Thumbnail showcase" className="relative mx-auto mt-10 w-full max-w-[1400px] px-2 sm:px-4"><ExploreImages presentation="showcase" /></section>}
            <InsufficientCreditsMessage isOpen={showCredits} onClose={() => setShowCredits(false)} requiredCredits={requiredCredits} />
            <SubscriptionExpiredMessage isOpen={showExpired} onClose={() => setShowExpired(false)} />
    </>;
}

