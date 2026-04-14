const{Server}=require('socket.io');
const jwt=require('jsonwebtoken');

let io;

const messageTimestamps=new Map();

const verifyJwt=(token)=>{
    try{return jwt.verify(token,process.env.JWT_SECRET||'your_secret_key');}catch(err){return null;}
};

const isRateLimited=(socketId,maxMessages=5,windowMs=1000)=>{
    const now=Date.now();const key=socketId;
    if(!messageTimestamps.has(key)){messageTimestamps.set(key,[]);}
    let timestamps=messageTimestamps.get(key);
    timestamps=timestamps.filter(t=>now-t<windowMs);
    if(timestamps.length>=maxMessages){return true;}
    timestamps.push(now);messageTimestamps.set(key,timestamps);return false;
};

const initializeSocket=(server)=>{
    io=new Server(server,{
        cors:{
            origin:(process.env.CORS_ORIGIN||'http://localhost:5173').split(',').map(o=>o.trim()),
            methods:["GET","POST"],
            credentials:true
        }
    });

    io.on('connection',(socket)=>{
        console.log('User connected:',socket.id);
        
        const token=socket.handshake.auth?.token;
        let userId=null;
        
        if(token){
            const decoded=verifyJwt(token);
            userId=decoded?.id||decoded?._id;
            socket.userId=userId;
        }

        socket.on('join-room',(roomId)=>{
            if(!roomId||typeof roomId!=='string'){
                return socket.emit('error',{message:'Invalid room ID'});
            }
            socket.join(roomId);
            socket.to(roomId).emit('room-update',{
                type:'player-joined',
                socketId:socket.id
            });
        });

        socket.on('leave-room',(roomId)=>{
            socket.leave(roomId);
            socket.to(roomId).emit('room-update',{
                type:'player-left',
                socketId:socket.id
            });
        });

        socket.on('game-start',(roomId)=>{
            io.to(roomId).emit('game-start',{startedAt:new Date()});
        });

        socket.on('code-update',(data)=>{
            if(!data||!data.roomId)return;
            socket.to(data.roomId).emit('code-update',{
                userId:socket.userId||data.userId,
                code:data.code
            });
        });

        socket.on('player-submitted',(data)=>{
            if(!data||!data.roomId)return;
            socket.to(data.roomId).emit('player-submitted',{
                userId:socket.userId||data.userId,
                testCasesPassed:data.testCasesPassed,
                testCasesTotal:data.testCasesTotal,
                accepted:data.accepted
            });
        });

        socket.on('game-end',(data)=>{
            if(!data||!data.roomId)return;
            io.to(data.roomId).emit('game-end',{
                winner:data.winner,
                finishedAt:new Date()
            });
        });

        socket.on('chat-message',(data)=>{
            if(!data||!data.roomId||!data.message)return;
            if(isRateLimited(socket.id,5,1000)){
                return socket.emit('error',{message:'Too many messages'});
            }
            io.to(data.roomId).emit('chat-message',{
                userId:socket.userId,
                username:data.username||'Anonymous',
                message:data.message,
                timestamp:new Date()
            });
        });

        socket.on('disconnect',()=>{
            console.log('User disconnected:',socket.id);
            messageTimestamps.delete(socket.id);
            for(const room of socket.rooms){
                if(room!==socket.id){
                    socket.to(room).emit('playerDisconnected',{
                        socketId:socket.id,
                        userId:socket.userId
                    });
                }
            }
        });
    });

    return io;
};

const getIO=()=>{
    if(!io)throw new Error('Socket.io not initialized');
    return io;
};

module.exports={initializeSocket,getIO};
