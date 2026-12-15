import type {Request,Response,NextFunction} from "express";
import express from "express"
import {z} from "zod";

let simulateOutage:boolean

const app=express();
app.use(express.json());
const Validation=z.object({
    name:z.string().min(1,"minimum 1 char").max(40,"character exceeded")
})

app.get('/api/packages/:name',(req:Request,res:Response)=>{
               const value= Validation.safeParse(req.params.name)
               if(!value.success){
                return res.status(400).json({
                    ok:false,
                    issues:value.error
                })
                
               }

})
const Metric={
    upStreamCalls:0,
    cacheHits:0,
    coalescedWaits:0,
    staleFallbacks:0

}
function pause(){
    setTimeout(()=>{

    },800)
}

async function fetchFromRegistry(name:string){
    Metric.upStreamCalls++;
    await pause();
    if(name=='falky'){
        throw new Error("Upstream registry unavailable")
    }
    simulateOutage=false;
    return {
        name,
        version:"1.4.2",
        downloads:name.length*1500,
        fetchedAt=Date.now()

    }
    const cacheMap=new Map<string,CacheEntry>();
    cacheMap.set(name,{data,expiresAt:5000});
    if(cacheMap.get(req.body)){
        let entry=cacheMap.get(req.body);
        if(Date.now<entry.expresAt){
            Metric.cacheHits++;
            res.set("X-cache","Hit")
        }
    }

     
     


}

const PORT=4000

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}` )
})