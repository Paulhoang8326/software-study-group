import { Router } from 'express';
import healthRoutes from './health.routes.js';
import studentRoutes from './students.routes.js';
import enrollmentRoutes from './enrollments.routes.js';
import courseRoutes from './courses.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/students', studentRoutes);
router.use('/courses', courseRoutes);
router.use('/enrollments', enrollmentRoutes);

export default router;
