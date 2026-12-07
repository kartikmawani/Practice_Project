import express from "express";
import type {Request,Response,NextFunction} from "express";
import {Router} from "express"
import {number, xid, z, ZodAny }from "zod"

const app=express()
app.use(express.json())

class AppError extends Error{
    statusCode:number;
    code:string;
    constructor(message:string,statusCode:number,code:string){
        super(message);
        this.statusCode=statusCode;
        this.code=code
    }
}

function requireApiKey(req:Request,res:Response,next:NextFunction):void{
              const apiKey=req.headers["x-api-key"];
              if(apiKey!=="secret_dev_key"){
                   return next(new AppError("Invalid  or missing api key",401,"Unauthorized"))
              }
              next()
}

app.get('/api/workspace/:workspaceId/leads',requireApiKey,(req:Request,res:Response,next:NextFunction)=>{
         const {workspaceId} = req.params
         if(typeof workspaceId!=="string" ||workspaceId.trim().length<3){
                return next (new AppError("workspacde id must be at least 3 chars",400,"Invalid_Param"))
         }
         const rawLimit=Number(req.query.limit?? "10")
         if(!Number.isFinite(rawLimit) || rawLimit<1 || rawLimit>50){
            return next(new AppError("limit must be between 1 & 50",400,"Invalid_Query"))
         }
         return res.status(200).json({
            ok:true,
            workspaceId,
            limit:Math.floor(rawLimit),
            leads:[]
         })
})
app.post('/api/leads',requireApiKey,(req:Request,res:Response,next:NextFunction)=>{
       const Validation=z.object({
        email:z.string().email(),
         company:z.string().trim().min(1)
       })
       const parsed=Validation.safeParse(req.body)
       if(!parsed.success){
         return res.status(400).json({
            ok:false,
            code:"Validation_Error",
            issues:parsed.error.issues
         })
       }
       try{
                 if(parsed.data.company.toLowerCase()==="crash"){
                     throw new AppError("Upstream enrichment failed",502,"Upstream_Error")
                 }
                 return res.status(201).json({
                    ok:true,
                    lead:parsed.data
                 })
       }
       catch(err:unknown){
        next(err)
       }
})

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        ok: false,
        code: err.code,
        message: err.message,
      });
    }
    return res.status(500).json({
      ok: false,
      code: "INTERNAL_ERROR",
      message: "Unexpected server error",
    });
  });

app.listen(3000,()=>{
    console.log("listening on 3000")
})