import Department from '../models/Department.js';
import Animal from '../models/Animal.js';
import animalService from '../services/animal.service.js';

export const getAllWithStats = async (req, res) => {
  try {
    const query = {};
    
    // Filtrage uniquement pour les agents
    if (req.user.role === 'agent') {
      // Un agent ne voit que les départements auxquels il est assigné via son profil
      // OU les départements des campagnes auxquelles il est assigné
      const userDepts = req.user.departments || [];
      
      // On récupère aussi les départements des campagnes où il est présent
      const campaignDepts = await animalService.getAssignedCampaignDepartments(req.user.id);
      
      const allAllowedDepts = [...new Set([
        ...userDepts.filter(id => id).map(id => id.toString()), 
        ...campaignDepts.filter(id => id).map(id => id.toString())
      ])];
      
      query._id = { $in: allAllowedDepts };
    }

    const departments = await Department.find(query);
    
    // On enrichit chaque département avec le nombre d'animaux
    const results = await Promise.all(departments.map(async (dept) => {
      const count = await Animal.countDocuments({ department: dept._id });
      return {
        ...dept._doc,
        animalCount: count
      };
    }));

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
