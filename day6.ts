interface ProvideResult{
     provider:string;
     latencyMs:number;
     data:string;
}

function delay(ms:number):Promise<void>{
    return new Promise((resolve)=>setTimeout(resolve,ms))
}

async function fetchFromProvider(provider:string,latencyMs:number,shouldFail:string){
     await delay(latencyMs);
    if(shouldFail){
        throw new Error(`${provider} unavailable`)
    }
    return {provider,
              latencyMs,
             data:`ok${provider}`
             }
}

 
    try{
        const reuslt=await Promise.all(tasks)
    }
    catch(err:unknown){
        if(err instanceof Error){
            return null
        }
        
    }
    finally{
        console.log("Strict batch process completed")
    }
}

async function fetchAllResilient(tasks:Promise<ProvideResult>[]):Promise<{succeeded:ProvideResult[];failed:string[]}>{
                const result= await Promise.allSettled(tasks)
                const succeeded:ProvideResult[]=[]
                const failed:string[]=[]
                for(const result of results){
                     if(result.status=="fullfilled"){
                        succeeded.push(result.value)
                     }
                      const msg=result.reason instanceof Error ? result.reason.message:String(result.reason) 
                      failed.push(msg)
                }
                return {succeeded,failed}
}
