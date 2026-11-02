/** Upgrade copy only. Feature access is still checked by the existing controls and server. */
export type UpgradeFeature = 'formats' | 'references' | 'face-photos' | 'styles' | 'models';

export function upgradeFeature(feature: UpgradeFeature, plan = 'Free') {
    const higherTier = plan === 'Plus';
    const features = {
        formats: { title: 'Create for more than YouTube', description: 'Choose the right shape for your next post, Short or story.', plan: 'Plus', benefits: ['Square and vertical formats', 'Resize from the same workspace', 'Available on Plus and Pro'] },
        references: { title: higherTier ? 'Give your idea more visual context' : 'Start with a visual reference', description: 'Show the AI the layout, colors and style you have in mind.', plan: higherTier ? 'Pro' : 'Plus', benefits: ['Guide the composition with example images', 'Control how closely the AI follows your reference', higherTier ? 'Pro includes up to 3 references per generation' : 'Plus includes 1 reference · Pro includes up to 3'] },
        'face-photos': { title: 'Give the AI more views of your face', description: 'Use several clear photos of the same person for your next thumbnail.', plan: higherTier ? 'Pro' : 'Plus', benefits: [higherTier ? 'Up to 5 face photos per generation with Pro' : 'Up to 3 face photos with Plus · 5 with Pro', 'Reuse the photos and personas you already saved'] },
        styles: { title: 'Make room for more saved styles', description: 'Keep different visual looks ready for your channels and projects.', plan: higherTier ? 'Pro' : 'Plus', benefits: [higherTier ? 'Save up to 6 styles with Pro' : 'Save up to 3 styles with Plus · 6 with Pro', 'Your existing saved styles stay available'] },
        models: { title: 'Choose the model for each idea', description: 'Explore more model options and choose the one that fits your workflow.', plan: 'Paid plans', benefits: ['Compare the available AI models', 'See the credit cost before generating', 'Your current V4 model stays available'] },
    };
    return features[feature];
}
