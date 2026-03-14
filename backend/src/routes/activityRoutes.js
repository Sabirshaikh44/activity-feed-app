const express = require("express");
const router = express.Router();

const { getActivities, createActivity, getFilters } = require("../controllers/activityController");

/**
 * @swagger
 * /activities:
 *   get:
 *     summary: Get activity feed
 *     tags: [Activities]
 *     parameters:
 *       - $ref: '#/components/parameters/tenantid'
 *       - $ref: '#/components/parameters/cursor'
 *       - $ref: '#/components/parameters/limit'
 *       - $ref: '#/components/parameters/type'
 *     responses:
 *       200:
 *         description: List of activities
 */
router.get("/activities", getActivities);


/**
 * @swagger
 * /activities:
 *   post:
 *     summary: Create activity
 *     tags: [Activities]
 *     parameters:
 *       - $ref: '#/components/parameters/tenantid'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               actorId:
 *                 type: string
 *               actorName:
 *                 type: string
 *               type:
 *                 type: string
 *               entityId:
 *                 type: string
 *               metadata:
 *                 type: object
 *     responses:
 *       201:
 *         description: Activity created
 */
router.post("/activities", createActivity);

/**
 * @swagger
 * /activities/filters:
 *   get:
 *     summary: Get available tenants and activity types for filtering
 *     tags: [Activities]
 *     responses:
 *       200:
 *         description: List of tenants and activity types
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tenants:
 *                   type: array
 *                   items:
 *                     type: string
 *                 types:
 *                   type: array
 *                   items:
 *                     type: string
 *             example:
 *               tenants:
 *                 - "74d302a0-a274-492b-9dc3-6eeb497db793"
 *                 - "1f7c2f30-b7e2-4c99-8a2e-556c3b48fa4a"
 *               types:
 *                 - "COURSE_CREATED"
 *                 - "COURSE_UPDATED"
 *                 - "USER_ENROLLED"
 *                 - "CERTIFICATE_GENERATED"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "Failed to fetch filters"
 */
router.get("/activities/filters", getFilters);

module.exports = router;