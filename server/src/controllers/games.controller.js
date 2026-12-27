import { getGameById, createGame, updateGame, deleteGame } from '../models/games.model.js';
function create(req, res){
    const data = req.body
    const game = createGame(data)
    return res.status(201).json(game)
}

function update(req, res){
    const id = Number(req.params.id)
    if(!getGameById(id)){
        return res.status(404).json({ error : "Game not found! Update failed" })
    }
    const data = req.body
    const game = updateGame(id, data)
    return res.status(200).json(game)
}

function _delete(req, res){
    const id = Number(req.params.id)
    const game = deleteGame(id)
    if(game){
        return res.status(204).send()
    }
    else{
        return res.status(404).json({ error : "Game not found! Deletion failed" })
    }
}

export { create, update, _delete}