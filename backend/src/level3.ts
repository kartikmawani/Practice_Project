import type {Request,Response,NextFunction }from "express";
import express from "express";
import {string, z} from "zod";

const validation=z.object({
    rawText:z.string().min(10,"Too short test").max(2000,"Text limit exceeded"),
    maxBudgetTier:z.enum(["fast-only","allow escalation"]).default("allow escalation")
})
const app=express();
app.use(express.json());

const egress=z.object({
    companyName:z.string().trim().min(1,"Name can't be empty"),
    roleTitle:z.string().trim().min(1,"Name can't be empty"),
    isRemote:z.boolean(),
    techStack:z.array(z.string()).min(1),
    confidence:z.number().min(0).max(0)
})
app.post('api/etract',async (req:Request,res:Response,next:NextFunction)=>{
         const checkData=validation.safeParse(req.body);
         if(!checkData.success){
            return res.status(400).json({
                message:"Bad Requests"
            })
         }
         try{
         const result=await fast_Model(checkData.data.rawText,AbortSignal.timeout(150))
                    JSON.parse(result)
         }
         catch(err){

         }
        
})

async function fast_Model(rawText:string,signal:AbortSignal){
    if (rawText.includes("SLOW_FAST")){
         const sleep=(ms:number)=>new Promise((resolve)=>setTimeout(resolve,ms))
         //const sleep=(ms)=>new Promise((resolve)=>setTimeout(resolve,ms))
         await sleep(3000)
    }
    if(rawText.includes('Bad_JSON')){
           return {
            text:"Sure! ```json\n{ companyName: broken"
           }
    }
    if(rawText.includes('Bad_JSON') && rawText.includes("Previous_Error")){
        return {
            companyName:"Acm",
               roleTitle:"fronte Intern",
               isRemote:true,
               confidence:0.8
        }
    }
    if(rawText.includes("MISSING_FIELD")){
        return {
               companyName:"Acme",
               roleTitle:"Backend Intern",
               isRemote:true,
               confidence:0.9

        }
    }
              
}

async function frontier-70b(rawText:string){
     const sleep=(ms:number)=>new Promise((resolve)=>setTimeout(resolve,ms))
     await sleep(450);

}