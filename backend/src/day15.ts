import type {Request,Response,NextFunction}  from "express"
import { error } from "node:console";
import {number, string, unknown, z} from "zod"

const API_KEY=process.env.API_KEY?.trim()|| "dev_secret"'
const PORT=Number(process.env.PORT ?? 3000);

const app=express();
app.use(express.json());

class AppError extends Error{
    private readonly statusCode:number;
    private readonly code:string;
    constructor(message:string,statusCode:number,code:string){
        super(message)
        this.statusCode=statusCode;
        this.code=code
    }
}

function SlidingWindowRateLimiter(){
    private readonly hits=new Map<string,number[]>();
    if()
}

type Output={
    type:"token";
    text:string
 } |
 {
    type:"done";
    totalTokens:number
 } |
 {
    type:"error";
    message:string
 }
 const Validation=z.object({
    prompt:z.string().trim().min(1,"Prompt is required").max(300),
    delayMs:z.number().int().min(20).max(500).default(100)
 })

 function requireApiKey(req:Request,res:Response,next:NextFunction){
     if(req.headers["x-api-key"]!==API_KEY){
        return next(new AppError("Invalide or missing Api key",401,"UNAUTHORIZED"))
     }
 }
 type dataValid=z.infer< typeof Validation>

async function* streamTokens(data:dataValid):<AsyncGenerator>{
     
     const Check=Validation.safeParse(data);
    if(!Check.success){
        return {
            type:"error",
            message:string
        }
    }
    const String= Check.data.prompt.split(/\s+/)
    for(const words of String){
        if
    }
     
}

app.post("/api/chat/stream",[requireApiKey,rateLimitMiddleware],async(req:Request,res:Response,next:NextFunction)=>{

            const parsed=Validation.safeParse(req.body);
            if(!parsed.success){
                return res.status(400).json({
                    ok:false,
                    code:"Validation_Error",
                    issue:parsed.error.issues
                })
            }
            res.header("Content-Type":"text/event-stream")
            res.header(Cache-Control:no-cache);
            res.header(Conntection:keep-alive)
            res.flustHeaders();
            const disconnectCtrl = new AbortController();
            res.on("close", () => {
            if (!res.writableFinished) {
                console.log("[SSE] Client disconnected mid-stream. Aborting.");
                disconnectCtrl.abort(new Error("Client disconnected"));
            }
            });
            const signal = AbortSignal.any([disconnectCtrl.signal, AbortSignal.timeout(10_000)]);

            try{
                if(parsed.data.prompt.toLowerCase()==="fail"){
                    throw new Error("Simulated provier failure")
                }
                for await (const even of streamTokens(parsed.data.prompt,parsed.data.delayMs,signal)){
                                          res.write(`data: ${JSON.stringify(event)}\n\n`)
                }
            }
            catch(err:unknown){
                if(!disconnectCtrl.signal.aborted){
                      res.write(`data: ${JSON.stringify({type:"error",message})}\n\n`)
                }
            }
            finally{
                res.end()
            }
})

app.post((err:Error,req:Request,res:Response,next:NextFunction)=>{
             if(res.headerSent){
                return next(err)
             }
             if(err instanceof AppError){
                return  res.status(err.statusCode).json({
                    ok:false,
                    code:err.code,
                    message:err.message
                })
             }
             else{
                 return res.status(500).json({
                    ok:false,
                    code:"INTERNAL_ERROR",
                    message:"Unexpected service error"
                 })
             }
})
 

const  server=app.listen(PORT,()=>{
    console.log(`App is listening on port ${PORT}`)
})