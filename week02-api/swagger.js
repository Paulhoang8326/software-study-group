import swaggerAutogenFactory from 'swagger-autogen';

const swaggerAutogen = swaggerAutogenFactory({ openapi: '3.0.0' });

const doc = {
  info: {
    title: 'REST API Documentation',
    description: 'Tài liệu API được sinh tự động',
  },
  servers: [
    {
      url: 'http://localhost:3000',
    },
  ],
};

const outputFile = './swagger-output.json';
// Truyền vào file gốc chứa app.use(...) để thư viện tự lần theo toàn bộ các route con
const routes = ['./src/app.js']; 

swaggerAutogen(outputFile, routes, doc);