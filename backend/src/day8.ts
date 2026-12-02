 

type StreamChunk=|{type:"token";text:string}|{type:"done";totalTokens:number};

function delay(ms:number):Promise<void>{
     return new Promise((resolve)=>{
         setTimeout(resolve,ms);
         return;
     })
}

async function*  mockTokenStream(words:string[],delayMs:number,signal?:AbortSignal):AsyncGenerator<StreamChunk>{
    let count=0;
    for(const word of words){
        if(signal?.aborted){
            throw signal?.reason ?? new Error("Stream Aborted")
             
        }
        await delay(delayMs);
        count++;
        yield await { type:"token",text:word}
    }
    yield  { type:"done",totalTokens:count}
}

async function collectStreamText(stream:AsyncIterable<StreamChunk>):Promise<{fullText:string,totalToken:number}>{
         const parts:string[]=[];
         let totalToken=0;
         for await (const  chunk of stream){
             if(chunk.type=="token"){
                parts.push(chunk.text)
             }
             else if( chunk.type=="done"){
                 
                 totalToken=chunk.totalTokens
             }

         }
         return {fullText:parts.join(""),totalToken}
}

async function* toSseFrames(stream:AsyncIterable<StreamChunk>):AsyncGenerator<string>{
      for await (const chunk of stream){
        yield    (`data  :${JSON.stringify(chunk)}`)
      }
}

async function main(){
    const res=await collectStreamText(mockTokenStream(["Hello","from","async","stream"],50));
    console.log("Test 1:", res)
    {
        fullText:"Hello from async stream";
        totalTokens:4
    }

     for await (const frame of toSseFrames(mockTokenStream(["chunk1","chunk2"],50))){
          console.log(process.stdout.write(frame))
     }
     const controller=new AbortController();
     const timerId=setTimeout(()=>controller.abort(new Error("Cliend Disconnected")),120)
  try{
         for await (const  frame of toSseFrames(mockTokenStream(["one","two","three","four","five"],50,controller.signal))){
               console.log(frame)
        }  
   }
   catch(err:unknown){
    console.log("Test 3:",err instanceof Error ? err.message: String(err))
}
   finally{
    clearTimeout(timerId)
   }

}

main()