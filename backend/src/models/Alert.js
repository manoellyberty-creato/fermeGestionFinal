import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    campaignId: {
      type: String, 
      required: true,
      index: true
    },

    type: {
      type: String,
      enum: ["mortality", "weight_loss", "disease", "stock", "health", "budget", "anomaly"],
      required: true
    },

    urgency: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      index: true
    },

    level: {
      type: String,
      enum: ["info", "warning", "danger"],
      default: "warning",
      index: true
    },

    message: {
      type: String,
      required: true
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed
    },

    status: {
      type: String,
      enum: ["new", "in_progress", "resolved"],
      default: "new",
      index: true
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    resolvedAt: {
      type: Date,
      default: null
    },

    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// alertSchema.index({ campaignId: 1, type: 1 });
// alertSchema.index({ createdAt: -1 });

export default mongoose.model("Alert", alertSchema);
