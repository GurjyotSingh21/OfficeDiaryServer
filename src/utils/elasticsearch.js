import { Client } from '@elastic/elasticsearch';

export const esClient = new Client({
  node: process.env.ELASTIC_URL, // ✅ Must be defined
  auth: {
    username: process.env.ELASTIC_USER,
    password: process.env.ELASTIC_PASS
  }
});
