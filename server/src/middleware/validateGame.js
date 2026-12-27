export default function validateGame(req, res, next){
    if(!req.body || typeof req.body !== 'object' || Array.isArray(req.body)){
        return res.status(400).json({ error : 'Missing body or invalid type of request!' })
    }
    const game = req.body
    if(typeof game.title !== 'string' || game.title.trim().length === 0){
        return res.status(400).json({ error : 'Missing title!' })
    }
    if(typeof game.genre !== 'string' || game.genre.trim().length === 0){
        return res.status(400).json({ error : 'Missing genre!' })
    }
    if(typeof game.price !== 'number' || !Number.isFinite(game.price) || game.price < 0){
        return res.status(400).json({ error : 'Invalid price!' })
    }
    return next()
}