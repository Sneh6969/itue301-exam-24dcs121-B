const NodeCache = require('node-cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

// 60-second TTL for in-memory caching of doctor directory
const cache = new NodeCache({ stdTTL: 60, checkperiod: 15 });

module.exports = {
  cache,
  DOCTORS_CACHE_KEY,
};
