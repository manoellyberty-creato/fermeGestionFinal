import express from 'express';
import * as deptCtrl from '../controllers/department.controller.js';
import requireAuth from '../middlewares/requireAuth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', deptCtrl.getAllWithStats); // Utilise la nouvelle fonction avec stats

export default router;
