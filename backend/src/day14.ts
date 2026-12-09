import express from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

const StreamRequestSchema=z.object({
    prompt:z.string().min(1,"Prompty is required").max(300),
    delayMs:z.number().int().min(20).max(500).default(120)
})

const app=express();
app.use(express.json());

type StreamEvent={type:"token"; text:string}|
                 {type:"done"; totalTokens:number}|
                  { type:"error" ;  message:string}

async function* streamTokens(prompt:string,delayMs:number,signal:AbortSignal):AsyncGenerator<StreamEvent>{
       const words=prompt.split(/\s+/);
         let count=0;
        for(const word of words){
            if(signal.aborted){
                return
            }
            await new Promise<void>((resolve)=>setTimeout(resolve,delayMs))
            if(signal.aborted){
                return;
            }
            count++;
            yield{
                type:"token",
                text:word
            }
        }
        yield{type:"done",totalTokens:count}
} 
app.use((err:Error,req:Request,res:Response,next:NextFunction)=>{
     if(res.headersSent){
           return 
             next(err)
        
     }
     else{
        return res.status(500).json({ok:false,code:"Internal Error"})
     }
})


app.get('/api/stream',async (req:Request,res:Response,next:NextFunction)=>{
       const parsed=StreamRequestSchema.safeParse(req.body);
       if(!parsed.success){
          return res.status(400).json({
              ok:false,
              issues:parsed.error.issues
          })
       }
       res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders();

        const controller=new AbortController();
        res.on("close",()=>{
              if(!res.writableFinished){
                console.log("[SSE] Client disconnected mid-stream.Aborting  generator")
                 controller.abort()
              }
        })
        
        try{
            if(parsed.data.prompt.toLowerCase()==="fail"){
                 throw new Error("Upstream LLM stream interrupted")
            }
                for await (const event of streamTokens(parsed.data.prompt,parsed.data.delayMs,controller.signal)){

                    res.write(`data :${JSON.stringify(event)}\n\n`)
                }
            }
            catch(err:unknown){
                if(!controller.signal.aborted){
                    const message=err instanceof Error ? err.message :String(err);
                    res.write(`data :${JSON.stringify({type:"error",message})}\n\n`)
                }
            }
            finally{
                res.end()
            }
        }
    )

    app.listen(3000,()=>{
        console.log("Server is listening on port 3000")
    })

    