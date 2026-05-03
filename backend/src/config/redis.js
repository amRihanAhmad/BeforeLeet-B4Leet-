const { createClient }  = require('redis');

const redisClient = createClient({

    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'redis-18365.crce281.ap-south-1-3.ec2.cloud.redislabs.com',
        port: 18365 //  10706
    }
    
});

module.exports = redisClient;

//  'redis-10706.crce179.ap-south-1-1.ec2.cloud.redislabs.com',