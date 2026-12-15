import type {Request,Response,NextFunction }from "express"
import express from "express";

const app=express();

app.use(express.json());

app.post('/api/transfers',(req:Request,res:Response,next:NextFunction)=>{
        const Key=req.get('Idempotency-Key');
        if(!Key || Key.length==0){
            return res.status(400).json({
                message:"Please provide idempotency key"
            })
        }
        const {fromAccount,toAccount}=req.body;
        if(!fromAccount || !toAccount || fromAccount==toAccount){
            return res.status(400).json({
                message:"Bad Requests"
            })
        }
        const Binding=crypto.createHash('sha256',Key)
        const Timeout=setTimeout(()=>{},1500)
        if(Key==req.get('Idempotency-Key')){
            return res.status(409).json({
                message:"Conflict between two request"
            }).set('Retry-After','2')
        }
        
})