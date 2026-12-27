import { getGameById, createGame, updateGame, deleteGame, getAllGames } from '../models/games.model.js';
function list(req, res) {
    const { search } = req.query;
    return res.json(getAllGames(search));
}

function getOne(req, res) {
    const game = getGameById(Number(req.params.id));

    if (!game) {
        return res.status(404).json({ error: 'Game not found' });
    }

    return res.json(game);
}

function create(req, res){
    const data = req.body
    const game = createGame(data)
    return res.status(201).json(game)
}

function update(req, res){
    const id = Number(req.params.id)
    const data = req.body
    const game = updateGame(id, data)
    if(!game){
        return res.status(404).json({ error : "Game not found! Update failed"})
    }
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

export { list, getOne, create, update, _delete };