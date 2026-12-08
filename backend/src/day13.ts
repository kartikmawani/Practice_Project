import  type { Request,Response,NextFunction} from "express";

type RateLimitResult=|{allowed:true;remaining:number}
                     | {allowed:false;retryAfterSec:number}

class SlidingWindowRateLimiter{
     private readonly windowMs:number;
     private readonly maxRequests:number;
     private readonly hits=new Map<string,number[]>();

     constructor(maxRequests:number,windowMs:number){
        this.maxRequests=maxRequests;
        this.windowMs=windowMs
     }
     check(key:string,nowMs:number=Date.now()):RateLimitResult{
         const history=this.hits.get(key)??[];
         const recent:number[]=history.filter((ts)=>ts>nowMs-this.windowMs);
        const oldest=recent[0]
         if(recent.length>=this.maxRequests && oldest!==undefined){
                       this.hits.set(key,recent);
            const retryAfterMs=Math.max(1,oldest+this.windowMs-nowMs);
            const retryAfterSec=Math.ceil(retryAfterMs/1000);
            return {allowed:false,retryAfterSec}
         }
         recent.push(nowMs)
         this.hits.set(key,recent);
         return {allowed:true,remaining: this.maxRequests-recent.length}
     }
}

function createRateLimitMiddleware(limiter:SlidingWindowRateLimiter){
      return (req:Request,res:Response,next:NextFunction):void=>{
            const clientKey=req.ip ?? "unknown";
            const decision=limiter.check(clientKey);
            if(!decision.allowed){
                res.setHeader("Retry-After",String(decision.retryAfterSec))
                  res.status(429).json({ok:false,code:"Rate_LIMITED",retryAfterSec:decision.retryAfterSec})
                  return 
            }
            next()
        }
}

function main() {
    // Max 3 requests per 10,000ms (10s) window
    const limiter = new SlidingWindowRateLimiter(3, 10_000);
    const ip = "192.168.1.10";
  
    console.log("t=1000ms (req 1):", limiter.check(ip, 1000));
    console.log("t=3000ms (req 2):", limiter.check(ip, 3000));
    console.log("t=5000ms (req 3):", limiter.check(ip, 5000));
    console.log("t=6000ms (req 4 - blocked):", limiter.check(ip, 6000));
    console.log("t=11500ms (req 5 - oldest expired):", limiter.check(ip, 11500));
  }
  
  main();