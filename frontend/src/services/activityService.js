import axios from "axios";

const API_URL = "http://localhost:3000/api/activities";

/* FETCH ACTIVITIES */
export const fetchActivities = async ({
    tenantId,
    limit = 10,
    type = "",
    cursor = null
}) => {

    if (!tenantId) {
        throw new Error("tenantId is required");
    }

    const response = await axios.get(API_URL, {
        params: {
            limit,
            type,
            cursor
        },
        headers: {
            tenantid: tenantId
        }
    });

    return response.data;

};


/* FETCH FILTERS */
export const fetchFilters = async () => {

    const response = await axios.get(
        "http://localhost:3000/api/activities/filters"
    );

    return response.data;

};