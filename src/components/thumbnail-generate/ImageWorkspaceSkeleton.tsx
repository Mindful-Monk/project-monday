import hero from './ImageInspiration.module.css';
import studio from './StudioComposer.module.css';
import { getImagePreviewStyle } from '@/lib/imagePreviewLayout';

const block = 'bg-white/[0.06] motion-safe:animate-pulse';

/** Also used while the image prompt tools load inside the existing card. */
export function ImageComposerSkeleton() {
    return <div role="status" aria-busy="true">
        <span className="sr-only">Loading image tools…</span>
        <div aria-hidden="true">
            <div className={`${studio.body} ${studio.generationBody}`} data-general-image="true">
                <div className="grid h-20 content-start gap-3 pt-2">
                    <div className={`${block} h-4 w-3/5 rounded-md`} />
                    <div className={`${block} h-3 w-2/5 rounded-md`} />
                </div>
                <div className={studio.summarySlot} />
            </div>
            <div className={`${studio.footer} ${studio.imageToolbar}`}>
                <div className={`${studio.tools} ${studio.imageToolbarTools}`}>
                    <div className={`${block} h-[34px] w-[34px] shrink-0 rounded-full`} />
                    <div className={`${block} h-[34px] w-[72px] shrink-0 rounded-full max-[399px]:w-14`} />
                    <div className={`${block} h-[34px] w-[140px] min-w-0 rounded-full max-sm:w-[120px]`} />
                </div>
                <div className={`${studio.generateActions} ${studio.imageToolbarActions}`}>
                    <div className={`${block} h-3 w-5 rounded-md max-[359px]:hidden`} />
                    <div className={`${block} h-10 w-10 shrink-0 rounded-full`} />
                </div>
            </div>
        </div>
    </div>;
}

export default function ImageWorkspaceSkeleton({ existingProject = false }: { existingProject?: boolean }) {
    return <div data-image-landing={!existingProject || undefined} className={`relative mx-auto max-w-[820px] px-4 pb-20 sm:px-8 ${studio.workspaceFlow} ${studio.imageWorkspace} ${existingProject ? 'pt-8 sm:pt-10' : ''}`}>
        {existingProject ? <div aria-hidden="true" className={`${block} mx-auto mb-6 w-full rounded-[18px]`} style={getImagePreviewStyle('1:1')} /> : <div className={studio.imageHeroWrap} aria-hidden="true">
            <div className={hero.showcase}>
                <div className={hero.stage}>
                    <div className={hero.fan}>
                        {[0, 1, 2, 3, 4].map(slot => <div key={slot} data-slot={slot} className={`${hero.panel} ${hero.placeholderPanel} motion-safe:animate-pulse`} />)}
                    </div>
                </div>
                <div className={hero.copy}><div className={`${hero.title} ${hero.placeholderTitle} motion-safe:animate-pulse`} /></div>
            </div>
        </div>}
        <div className={`${studio.card} ${studio.imageComposer}`}>
            <div className={studio.cardHeader} aria-hidden="true">
                <div className="flex h-8 items-center gap-3">
                    <div className={`${block} h-8 w-[92px] rounded-full`} />
                    <div className={`${block} h-4 w-12 rounded-md`} />
                </div>
            </div>
            <ImageComposerSkeleton />
        </div>
        <div className="h-5" aria-hidden="true" />
    </div>;
}
