import mongoose from 'mongoose';

const uploadSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    fingerprint: { type: String, required: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    name: { type: String, required: true, maxlength: 180 },
    mimeType: String, size: Number, width: Number, height: Number,
    hidden: { type: Boolean, default: false },
}, { timestamps: true });
uploadSchema.index({ userId: 1, fingerprint: 1 }, { unique: true });
uploadSchema.index({ userId: 1, hidden: 1, _id: -1 });

const personaSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    uploadIds: { type: [mongoose.Schema.Types.ObjectId], required: true, validate: (ids: unknown[]) => ids.length >= 1 && ids.length <= 3 },
}, { timestamps: true });
personaSchema.index({ userId: 1, createdAt: -1 });
export const UploadAsset = mongoose.models.UploadAsset || mongoose.model('UploadAsset', uploadSchema);
export const Persona = mongoose.models.Persona || mongoose.model('Persona', personaSchema);
const migrationSchema = new mongoose.Schema({ userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true }, source: { type: String, default: 'projects' }, cursor: { type: String, default: null } });
export const UploadLibraryState = mongoose.models.UploadLibraryState || mongoose.model('UploadLibraryState', migrationSchema);
