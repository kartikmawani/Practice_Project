import crypto from "node:crypto";
import type {Request,Response,NextFunction }from  "express";
import {z} from "zod";
import express from "express"

const app=express();
app.use(express.json());

interface RepoSnapshot{
    repo:string,
    stars:number,
    primaryLanguage:string,
    fetchedAt:number
}
interface CacheEntry{
    payload:RepoSnapshot,
    etag:string
}
const RepoParamSchema=z.object({
    
})
app.listen(3000,()=>{
    console.log("app is listening on 3000")
})