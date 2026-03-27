import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  campaignId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  category: {
    type: String,
    enum: ['feeding', 'health', 'cleaning', 'maintenance', 'inventory', 'other'],
    default: 'other'
  },
  completedAt: {
    type: Date
  },
  notes: {
    type: String
  }
}, { timestamps: true });

// Index pour optimiser les requêtes
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ campaignId: 1 });
taskSchema.index({ dueDate: 1 });

export default mongoose.model('Task', taskSchema);
