 
class AppError extends Error{
     
    statusCode:number;
    code:string;
     constructor(message:string,statusCode:number,code:string){
        super(message);
         this.statusCode=statusCode;
         this.code=code;
        this.name="AppError";
     }
      
}

function extractMessage(input:unknown):string{
    if(typeof input==='string'){
        return input.trim()
    }
    if(input instanceof Error){
        return input.message
    }
    if(typeof input==="object" && input!==null && "error" in input &&  typeof input.error==="string"){
        return input.error
    }
    else{
        return "Unknown Error"
    }
}
interface HttpErrorResponse {
     status: number;
      code: string;
       message: string
     }

function toHttpError(err: unknown): HttpErrorResponse{

    if (err instanceof AppError){
        return { 
            status: err.statusCode,
             code: err.code,
              message: err.message
             }
    }
    if(err instanceof SyntaxError){
        return { status: 400,
             code: "INVALID_JSON",
              message: err.message }
        }

        if(err instanceof Error){
            return { status: 500, code: "INTERNAL_ERROR", message: err.message }
        }

        else{
            return { status: 500, code: "UNKNOWN_ERROR", message: extractMessage(err) }
        }
    }

    type ParseResult = { ok: true; data: unknown } | { ok: false; error: HttpErrorResponse }

    function safeParseJson(raw: string): ParseResult{
        try{
           return   { ok: true, data: JSON.parse(raw) }
        }
        catch(err:unknown){
            return { ok: false, error: toHttpError(err) }
        }
    }

    console.log("1:", safeParseJson('{"user":"kartik"}'));
    console.log("2:", safeParseJson("{bad json}"));
    console.log("3:", toHttpError(new AppError("Rate limit exceeded", 429, "RATE_LIMITED")));
    console.log("4:", toHttpError({ error: "Upstream socket closed" }));
    console.log("5:", toHttpError(404));