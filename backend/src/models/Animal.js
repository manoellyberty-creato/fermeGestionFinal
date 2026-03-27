import mongoose from 'mongoose';

const animalSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  tagNumber: { type: String, unique: true, sparse: true }, // Pour identification unique
  espece: { type: String, required: true },
  race: { type: String },
  age: { type: Number },
  dateOfBirth: { type: Date },
  statut: { type: String, default: 'En forme' }, // On garde statut pour compatibilité
  healthStatus: { type: String, default: 'healthy' }, // Pour animalService
  weight: { type: Number }, // Poids actuel
  currentWeight: { type: Number }, // Pour compatibilité frontend
  qrCode: { type: String },
  
  // Lien vers le département
  department: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Department',
    required: true 
  },
  
  // Lien vers la campagne (utilisé par AnimalService)
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign'
  },
  
  // Historique de croissance
  growthHistory: [{
    date: { type: Date, default: Date.now },
    weight: { type: Number }
  }],
  
  // Données de vente
  salePrice: { type: Number },
  saleDate: { type: Date },
  purchasePrice: { type: Number },
  purchaseDate: { type: Date }

}, { timestamps: true });

// Alias pour compatibilité AnimalService (species -> espece, status -> statut)
animalSchema.virtual('name')
  .get(function() { return this.nom; })
  .set(function(v) { this.nom = v; });

animalSchema.virtual('species')
  .get(function() { return this.espece; })
  .set(function(v) { this.espece = v; });

animalSchema.virtual('status')
  .get(function() { return this.statut; })
  .set(function(v) { this.statut = v; });

// Activer les virtuals lors de la conversion JSON
animalSchema.set('toJSON', { virtuals: true });
animalSchema.set('toObject', { virtuals: true });

export default mongoose.model('Animal', animalSchema);
