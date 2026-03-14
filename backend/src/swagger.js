const swaggerJsDoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Activity Feed API",
            version: "1.0.0",
            description: "Tenant isolated Activity Feed Service API"
        },

        servers: [
            {
                url: "http://localhost:3000/api"
            }
        ],

        components: {
            parameters: {

                tenantid: {
                    name: "tenantid",
                    in: "header",
                    required: true,
                    schema: {
                        type: "string"
                    },
                    description: "Tenant ID for multi-tenant isolation"
                },

                cursor: {
                    name: "cursor",
                    in: "query",
                    required: false,
                    schema: {
                        type: "string"
                    },
                    description: "Cursor for pagination"
                },

                limit: {
                    name: "limit",
                    in: "query",
                    required: false,
                    schema: {
                        type: "integer",
                        default: 20
                    },
                    description: "Number of records per request"
                },

                type: {
                    name: "type",
                    in: "query",
                    required: false,
                    schema: {
                        type: "string"
                    },
                    description: "Filter activities by type"
                }

            }
        }
    },

    apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJsDoc(options);

module.exports = swaggerSpec;