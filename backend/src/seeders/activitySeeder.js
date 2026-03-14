// seeders/activitySeeder.js
const { faker } = require("@faker-js/faker");
const Activity = require("../models/Activity");

async function seedActivities() {
    const count = await Activity.countDocuments();
    if (count > 0) {
        console.log("Activities already exist, seeder skipped.");
        return;
    }

    const tenants = ["tenant1", "tenant2", "tenant3"];
    const types = ["COURSE_CREATED", "COURSE_UPDATED", "USER_ENROLLED", "CERTIFICATE_GENERATED"];

    const activities = [];

    for (let i = 0; i < 100; i++) {
        activities.push({
            tenantId: faker.helpers.arrayElement(tenants),
            actorId: faker.string.uuid(),
            actorName: faker.person.fullName(),
            type: faker.helpers.arrayElement(types),
            entityId: faker.string.uuid(),
            metadata: { title: faker.lorem.words(3) },
            createdAt: faker.date.recent({ days: 30 }),
        });
    }

    await Activity.insertMany(activities);
    console.log("Seeder inserted 100 activities");
}

module.exports = seedActivities;