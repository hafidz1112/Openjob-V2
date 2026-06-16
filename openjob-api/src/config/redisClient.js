const redis = require('redis');

const client = redis.createClient({
  url: `redis://${process.env.REDIS_HOST || '127.0.0.1'}:6379`
});

client.on('error', (err) => console.error('❌ Redis Client Error', err));

(async () => {
  await client.connect();
  console.log('✅ REDIS BERHASIL TERHUBUNG!');
})();

module.exports = client;