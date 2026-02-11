const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-14694.crce182.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 14694
    }
});

module.exports=redisClient;