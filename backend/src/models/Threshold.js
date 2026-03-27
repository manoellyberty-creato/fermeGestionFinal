import mongoose from "mongoose";

const thresholdSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["mortality", "weight_loss", "stock", "budget"],
      required: true,
      unique: true
    },
    
    warningValue: {
      type: Number,
      required: true
    },
    
    criticalValue: {
      type: Number,
      required: true
    },
    
    unit: {
      type: String,
      default: "%"
    },
    
    description: {
      type: String
    },
    
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Threshold", thresholdSchema);
