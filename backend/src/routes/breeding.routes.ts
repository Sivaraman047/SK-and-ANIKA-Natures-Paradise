import { Router } from 'express';
import {
	assignBreedingFamily,
	createBirdRecord,
	getFoundationFlock,
	validateBirdPedigree,
	listBirds,
	getBird,
	updateBird,
	deleteBird,
	listFamilies,
	getFamily,
	createFamily,
	updateFamily,
	deleteFamily,
	listEggs,
	updateEgg,
	deleteEgg,
	updateIncubation,
	deleteIncubation,
	updateChick,
	deleteChick,
	updateCertificate,
	deleteCertificate,
	createEgg,
	listIncubations,
	createIncubation,
	listChicks,
	createChick,
	listCertificates,
	createCertificate
} from '../controllers/breeding.controller.js';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';

export const breedingRouter = Router();

breedingRouter.get('/foundation-flock', getFoundationFlock);
breedingRouter.get('/validate-pedigree', validateBirdPedigree);
// Birds CRUD
breedingRouter.get('/birds', listBirds);
breedingRouter.get('/birds/:id', getBird);
breedingRouter.post('/birds', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'BREEDING_MANAGER'), createBirdRecord);
breedingRouter.put('/birds/:id', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'BREEDING_MANAGER'), updateBird);
breedingRouter.delete('/birds/:id', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'BREEDING_MANAGER'), deleteBird);

// Families CRUD
breedingRouter.get('/families', listFamilies);
breedingRouter.get('/families/:id', getFamily);
breedingRouter.post('/families', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), createFamily);
breedingRouter.put('/families/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), updateFamily);
breedingRouter.delete('/families/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), deleteFamily);

breedingRouter.post('/validate-pedigree', validateBirdPedigree);
breedingRouter.post('/assignments', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), assignBreedingFamily);

// Eggs
breedingRouter.get('/eggs', listEggs);
breedingRouter.post('/eggs', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), createEgg);
breedingRouter.put('/eggs/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), updateEgg);
breedingRouter.delete('/eggs/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), deleteEgg);

// Incubation
breedingRouter.get('/incubations', listIncubations);
breedingRouter.post('/incubations', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), createIncubation);
breedingRouter.put('/incubations/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), updateIncubation);
breedingRouter.delete('/incubations/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), deleteIncubation);

// Chicks
breedingRouter.get('/chicks', listChicks);
breedingRouter.post('/chicks', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), createChick);
breedingRouter.put('/chicks/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), updateChick);
breedingRouter.delete('/chicks/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), deleteChick);

// Certificates
breedingRouter.get('/certificates', listCertificates);
breedingRouter.post('/certificates', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), createCertificate);
breedingRouter.put('/certificates/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), updateCertificate);
breedingRouter.delete('/certificates/:id', requireAuthentication, requireRoles('ADMIN', 'BREEDING_MANAGER'), deleteCertificate);
