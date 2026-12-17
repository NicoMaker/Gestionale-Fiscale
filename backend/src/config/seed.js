require("./seed/create-schema-parte1");
const { createSchema } = require("./seed/create-schema-parte2");
const { seedData } = require("./seed/seed-data");

module.exports = { createSchema, seedData };
