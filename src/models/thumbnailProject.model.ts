import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ['thumbnail', 'image'], default: 'thumbnail' },
    clientId: { type: String },
    title: { type: String, required: true, maxlength: 120, default: 'Untitled project' },
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    draftRevision: { type: Number, default: 0 },
    draftSaveId: { type: String },
    entryCount: { type: Number, default: 0 },
}, { timestamps: true });
projectSchema.index({ userId: 1, updatedAt: -1, _id: -1 });
projectSchema.index({ userId: 1, clientId: 1 }, { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } });

// Entries live separately: a long project must not hit MongoDB's document size limit.
const entrySchema = new mongoose.Schema({
    projectId: { type: mongoose.Schema.Types.ObjectId, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    id: { type: String, required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
    sequence: { type: Number, required: true },
    type: { type: String, enum: ['generate', 'edit'], required: true },
    status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued' },
    title: { type: String, maxlength: 120 },
    aiTitle: Boolean,
    aspectRatio: String,
    url: String,
    compressedUrl: String,
    parentId: String,
    sourceImage: mongoose.Schema.Types.Mixed,
    generationDraft: mongoose.Schema.Types.Mixed,
    editPrompt: String,
    error: String,
}, { timestamps: true });
entrySchema.index({ projectId: 1, id: 1 }, { unique: true });
entrySchema.index({ projectId: 1, sequence: -1 });
entrySchema.index({ projectId: 1, status: 1 });

// Hot reload can retain the previous schema, which would silently discard save IDs.
const cachedProject = mongoose.models.ThumbnailProject;
if (cachedProject && !cachedProject.schema.path('kind')) { cachedProject.schema.add({ kind: projectSchema.obj.kind }); cachedProject.recompileSchema(); }
if (cachedProject && (!cachedProject.schema.path('clientId') || !cachedProject.schema.path('draftSaveId'))) mongoose.deleteModel('ThumbnailProject');
export const ThumbnailProject = mongoose.models.ThumbnailProject || mongoose.model('ThumbnailProject', projectSchema);
export const ProjectEntry = mongoose.models.ThumbnailProjectEntry || mongoose.model('ThumbnailProjectEntry', entrySchema);
