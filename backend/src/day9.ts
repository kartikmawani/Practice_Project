 

interface ParseQuery{
    page:number;
    tags:string[];
}

function extractBearerToken(authHeader?:string):string | null{
    if(!authHeader){
        return null;
    }
    const parts:string[]=authHeader.trim().split(/\s+/);
     if(!parts[1]){
        return null
     }
      if(parts.length==2){
          if(parts[0]?.toLowerCase()=="bearer" &&  parts[1].length>0 && parts[1])
         return parts[1]
     
}
    
        return null
    
}

function parseSearchParams(rawQuery:string):ParseQuery{
             const params=new URLSearchParams(rawQuery);
             const rawPage=Number(params.get("page") ?? "1");
              
             const page=Number.isFinite(rawPage) && rawPage>=1 ? Math.floor(rawPage):1;

             const tagParams=params.getAll("tag");
             const tags=tagParams.map((tagParam)=>tagParam.trim().toLowerCase())
                              .filter((t)=>t.length>0)

            return {
                page:page,
                tags:tags
            }
}

function redactSecrets(logLine:string):string{
        const Key:string=logLine.replace(/sk_[a-zA-Z0-9_]+/g, "sk_***");
        return  Key
}

function main() {
    console.log("1:", extractBearerToken("  Bearer tok_9912  "));
    console.log("2:", extractBearerToken("Basic abc123"));
    console.log("3:", parseSearchParams("?page=3&tag=TS&tag=%20Node%20&tag="));
    console.log("4:", redactSecrets("Upstream rejected key sk_live_abc123 and sk_test_999"));
  }
  
  main();