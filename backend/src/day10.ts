import crypto from "node:crypto";

function requireEnv(key:string,fallback?:string):string{
     const raw=process.env[key]?? fallback;
     if(!raw|| raw.trim().length===0){
        console.error(`\Missing required env var: ${key}`)
        process.exit(1)
     }
     return raw.trim()
}

function generateRequestId():string{
    return crypto.randomUUID()
}

function verifyWebhookSignature(payload:string,signatureHex:string,secret:string):boolean{
        const expectedHex=crypto.createHmac("sha256",secret).update(payload).digest("hex");
        const expectedBuf=Buffer.from(expectedHex,"utf8");
        const receiveBuf=Buffer.from(signatureHex,"utf8");
        if(expectedBuf.length!=receiveBuf.length){
            return false
        }
        return crypto.timingSafeEqual(expectedBuf,receiveBuf)
}

function registerShutdownHandlers(onCleanup:()=>Promise<void>):void{
    let isShuttingDown=false;
    async function shutdown(signal:string){
        if(isShuttingDown){
            return;
        }
        isShuttingDown=true;
        console.log(`\n Received ${signal}.Starting gracefull shutdown...`)
        const watchdog = setTimeout(() => {
            console.error("Cleanup timed out. Forcing exit.");
            process.exit(1);
          }, 3000);
          watchdog.unref();
          try{
            await onCleanup()
            clearTimeout(watchdog);
            console.log("Cleanup complete Exiting")
            process.exit(0)
          }
          catch(err:unknown){
               console.log(err instanceof Error ? err.message:String(err))
               process.exit(1)
          }
    }
    process.on("SIGINT",()=>void shutdown("SIGINT"));
    process.on("SIGTERM",()=>void shutdown("SIGTERM"))
    
}


async function main() {
    const envMode = requireEnv("NODE_ENV", "development");
    console.log("1. Env mode:", envMode);
    console.log("2. Request ID:", generateRequestId());
  
    const secret = "whsec_test_123";
    const body = JSON.stringify({ event: "lead.created", id: 42 });
    const validSig = crypto.createHmac("sha256", secret).update(body).digest("hex");
  
    console.log("3a. Valid sig:", verifyWebhookSignature(body, validSig, secret));
    console.log("3b. Tampered sig:", verifyWebhookSignature(body, "0".repeat(validSig.length), secret));
    console.log("3c. Short sig:", verifyWebhookSignature(body, "bad_len", secret));
  
    registerShutdownHandlers(async () => {
      console.log("Draining active jobs...");
      await new Promise<void>((resolve) => setTimeout(resolve, 400));
      console.log("Database pool closed.");
    });
  
    console.log("4. Waiting 5s (press Ctrl+C now to test SIGINT)...");
    await new Promise<void>((resolve) => setTimeout(resolve, 5000));
    console.log("5. Normal exit without signal.");
  }
  
  main();