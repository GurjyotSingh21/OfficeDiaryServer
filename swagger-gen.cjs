// swagger-gen.js
const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Your API Title',
    description: 'Auto-generated Swagger docs for your backend',
    version: '1.0.0',
  },
  host: 'omsshopcarddserver-production.up.railway.app',
  schemes: ['https'],
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./src/app.js']; // or your main entry file

swaggerAutogen(outputFile, endpointsFiles, doc);
