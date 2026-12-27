export default function errorHandler(err, req, res, next){
    console.error(err)
    if(err instanceof SyntaxError && err.status === 400 && ('body' in err || err.type === 'entity.parse.failed')){
        return res.status(400).json({ error : "Invalid JSON!"})
    }
    return res.status(500).json({ error : "Internal server error!" })
}