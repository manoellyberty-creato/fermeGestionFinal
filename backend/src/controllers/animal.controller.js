import animalService from '../services/animal.service.js';
import qrCodeService from '../services/qrCode.service.js';

/**
 * Récupère tous les animaux
 */
export const getAll = async (req, res) => {
  try {
    const filters = { ...req.query };

    // Logique de filtrage
    if (req.user.role === 'agent') {
      // Un agent ne voit que les animaux des campagnes auxquelles il est assigné
      const assignedCampaigns = await animalService.getAssignedCampaigns(req.user.id);
      filters.campaign = { $in: assignedCampaigns };
    }

    const animals = await animalService.getAllAnimals(filters);
    res.json(animals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Récupère un animal par son ID
 */
export const getOne = async (req, res) => {
  try {
    const animal = await animalService.getAnimalById(req.params.id);
    res.json(animal);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

/**
 * Crée un nouvel animal
 */
export const create = async (req, res) => {
  try {
    const animal = await animalService.createAnimal(req.body);
    
    // Générer et sauvegarder le QR code
    const qrCode = await qrCodeService.generateAnimalQRCode(animal._id);
    await animalService.updateAnimal(animal._id, { qrCode });
    
    const updatedAnimal = await animalService.getAnimalById(animal._id);
    res.status(201).json(updatedAnimal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * Met à jour un animal
 */
export const update = async (req, res) => {
  try {
    const updated = await animalService.updateAnimal(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * Supprime un animal
 */
export const remove = async (req, res) => {
  try {
    await animalService.deleteAnimal(req.params.id);
    res.json({ message: "Animal supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Génère un QR code pour un animal
 */
export const generateQRCode = async (req, res) => {
  try {
    const qrCode = await qrCodeService.generateAnimalQRCode(req.params.id);
    if (req.query.format === 'binary') {
        const buffer = Buffer.from(qrCode.split(',')[1], 'base64');
        res.type('png').send(buffer);
    } else {
        res.json({ qrCode });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Enregistre un poids pour un animal
 */
export const recordWeight = async (req, res) => {
  try {
    const { weight, date } = req.body;
    const animal = await animalService.recordWeight(req.params.id, weight, date);
    res.json(animal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * Scanne un animal par son tagNumber
 */
export const scan = async (req, res) => {
  try {
    const animal = await animalService.getAnimalByTagNumber(req.params.tagNumber);
    res.json(animal);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

/**
 * Met à jour le poids d'un animal (via scan)
 */
export const updateWeight = async (req, res) => {
  try {
    const animal = await animalService.updateAnimalWeight(req.params.tagNumber, req.body.weight);
    res.json(animal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * Met à jour le statut d'un animal (via scan)
 */
export const updateStatus = async (req, res) => {
  try {
    const { status, ...additionalData } = req.body;
    const animal = await animalService.updateAnimalStatus(req.params.tagNumber, status, additionalData);
    res.json(animal);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * Récupère les statistiques des animaux pour une campagne
 */
export const getCampaignStats = async (req, res) => {
  try {
    const stats = await animalService.getCampaignAnimalStats(req.params.campaignId);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
