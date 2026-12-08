const express = require('express');
const router = express.Router();
const yatraController = require('../controllers/yatra.controller');
const itineraryController = require('../controllers/itinerary.controller');
const itineraryAiController = require('../controllers/itinerary-ai.controller');
const logisticsController = require('../controllers/logistics.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth');


router.use(authenticate); // Protected via JWT

// Core Yatra endpoints

// AI Generator & Itinerary Management

router.post('/', authorizeRoles('yatri', 'yatri-leader', 'admin'), yatraController.createYatra);
router.get('/join/:inviteCode', yatraController.getYatraInvitePreview);
router.post('/join/:inviteCode', yatraController.joinYatraByLink);
router.get('/my-yatras', yatraController.getMyYatras);
router.get('/:id', yatraController.getYatraDetails);
router.post('/:id/publish', authorizeRoles('yatri-leader', 'admin'), yatraController.publishYatra);

// 16-Step Policy Builder Endpoints
router.post('/:id/policies', authorizeRoles('yatri-leader', 'admin'), yatraController.saveYatraPolicies);
router.get('/:id/policies', yatraController.getYatraPolicies);


router.post('/:id/itinerary/generate-ai', authorizeRoles('yatri-leader', 'admin'), itineraryAiController.generateAiItinerary);
router.get('/:id/itinerary', itineraryController.getYatraItinerary);
router.post('/:id/itinerary/stops', authorizeRoles('yatri-leader', 'admin'), itineraryController.addStopToDay);
router.put('/:id/itinerary/days/:dayNumber/stops/:stopId', authorizeRoles('yatri-leader', 'admin'), itineraryController.updateStopInDay);
router.delete('/:id/itinerary/days/:dayNumber/stops/:stopId', authorizeRoles('yatri-leader', 'admin'), itineraryController.removeStopFromDay);
router.patch('/:id/itinerary/days/:dayNumber/stops/:stopId', authorizeRoles('yatri-leader', 'admin'), itineraryController.moveStopInDay);

router.get('/:id/logistics', logisticsController.getYatraLogistics);
router.put('/:id/logistics/transport', logisticsController.saveTransport);
router.put('/:id/logistics/accommodations', logisticsController.saveAccommodation);
router.put('/:id/logistics/rooms', logisticsController.saveRoomAllocation);
router.post('/:id/logistics/payments', logisticsController.recordAccommodationPayment);

module.exports = router;