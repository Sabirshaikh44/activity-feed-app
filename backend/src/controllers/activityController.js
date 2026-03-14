const Activity = require("../models/Activity");

/* ---------------- CREATE ACTIVITY ---------------- */

exports.createActivity = async (req, res) => {
    try {

        const { tenantId, actorId, actorName, type, entityId, metadata } = req.body;

        const activity = await Activity.create({
            tenantId,
            actorId,
            actorName,
            type,
            entityId,
            metadata
        });

        return res.status(201).json(activity);

    } catch (error) {

        console.error("Create Activity Error:", error);

        return res.status(500).json({
            message: "Failed to create activity"
        });

    }
};


/* ---------------- GET ACTIVITIES (CURSOR PAGINATION) ---------------- */

exports.getActivities = async (req, res) => {

    try {
        const query = {};
        const tenantId = req.headers["tenantid"];

        if (!tenantId) {
            return res.status(400).json({
                message: "tenantid header is required"
            });
        }

        query.tenantId = tenantId;

        const { cursor, type } = req.query;
        const limit = parseInt(req.query.limit) || 20;


        if (type) {
            query.type = type;
        }

        if (cursor) {
            query.createdAt = { $lt: new Date(cursor) };
        }

        const activities = await Activity.find(query)
            .sort({ createdAt: -1 })
            .limit(limit + 1)
            .select("actorId actorName tenantId type entityId metadata createdAt")
            .lean();

        let nextCursor = null;

        // check if more data exists
        if (activities.length > limit) {
            const nextItem = activities.pop();
            nextCursor = nextItem.createdAt;
        }

        return res.json({
            data: activities,
            nextCursor
        });

    } catch (error) {

        console.error("Fetch Activities Error:", error);

        return res.status(500).json({
            message: "Failed to fetch activities"
        });

    }
};


/* ---------------- GET FILTERS ---------------- */

exports.getFilters = async (req, res) => {

    try {

        const [tenants, types] = await Promise.all([
            Activity.distinct("tenantId"),
            Activity.distinct("type")
        ]);

        return res.json({
            tenants,
            types
        });

    } catch (error) {

        console.error("Fetch Filters Error:", error);

        return res.status(500).json({
            message: "Failed to fetch filters"
        });

    }

};