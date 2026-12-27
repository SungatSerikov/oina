const games = [
    {
        id: 1,
        title: 'Tulpar',
        genre: 'Adventure',
        price: 14990
    },
    {
        id: 2,
        title: 'Ember Oath',
        genre: 'RPG',
        price: 17990
    },
    {
        id: 3,
        title: 'Alma Drift',
        genre: 'Racing',
        price: 8990
    }
];

let nextId = 4;

export function getAllGames(search) {
    if (!search) {
        return games;
    }
    return games.filter(game => game.title.toLowerCase().includes(search.toLowerCase()));
}

export function getGameById(id) {
    return games.find(f => f.id === id);
}

export function createGame(data) {
    const game = { ...data, id: nextId++ };
    games.push(game);
    return game;
}

export function updateGame(id, data) {
    const game = getGameById(id);
    if (!game) {
        return undefined;
    }
    Object.assign(game, data, { id });
    return game;
}

export function deleteGame(id) {
    const index = games.findIndex((f) => f.id === id);
    if (index === -1) {
        return false;
    }
    games.splice(index, 1);
    return true;
}