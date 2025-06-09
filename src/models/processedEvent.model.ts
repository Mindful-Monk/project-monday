// models/processedEvent.model.ts
import mongoose, { Schema, Document } from "mongoose";

export interface IProcessedEvent extends Document {
  eventId: string;
  createdAt: Date;
}

const ProcessedEventSchema = new Schema<IProcessedEvent>({
  eventId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: "7d" // auto-delete after 7 days (adjust for your retry window)
  }
});

export default mongoose.models.ProcessedEvent ||
  mongoose.model<IProcessedEvent>("ProcessedEvent", ProcessedEventSchema);
