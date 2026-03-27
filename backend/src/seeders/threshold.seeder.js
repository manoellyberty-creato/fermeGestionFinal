import mongoose from "mongoose";
import Threshold from "../models/Threshold.js";
import 'dotenv/config';

const thresholds = [
  {
    type: "mortality",
    warningValue: 2,
    criticalValue: 5,
    unit: "%",
    description: "Taux de mortalité par campagne"
  },
  {
    type: "weight_loss",
    warningValue: 5,
    criticalValue: 10,
    unit: "%",
    description: "Perte de poids par rapport à la moyenne"
  },
  {
    type: "stock",
    warningValue: 20,
    criticalValue: 5,
    unit: "unités",
    description: "Niveau de stock d'aliments"
  },
  {
    type: "budget",
    warningValue: 90,
    criticalValue: 100,
    unit: "%",
    description: "Consommation du budget de campagne"
  }
];

const seedThresholds = async () => {
  try {
    const uri = process.env.MONGO_URL || "mongodb://127.0.0.1:27017";
    const dbName = process.env.DB_NAME || "ferme_db";
    
    await mongoose.connect(uri, { dbName });
    console.log(`Connecté à MongoDB (${dbName}) pour le seeding des seuils...`);

    await Threshold.deleteMany({});
    await Threshold.insertMany(thresholds);

    console.log("Seuils insérés avec succès !");
    process.exit(0);
  } catch (error) {
    console.error("Erreur lors du seeding:", error);
    process.exit(1);
  }
};

seedThresholds();
