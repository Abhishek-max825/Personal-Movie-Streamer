import axios from 'axios';

async function findImdbId(query: string) {
    try {
        const cleanQuery = query.replace(/[^a-zA-Z0-9 ]/g, ' ').split(' ').slice(0, 3).join(' ');
        console.log(`Searching IMDB for: ${cleanQuery}`);

        const url = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(cleanQuery)}.json`;
        const response = await axios.get(url);

        if (response.data && response.data.d && response.data.d.length > 0) {
            const firstMatch = response.data.d.find((item: any) => item.id && item.id.startsWith('tt'));
            if (firstMatch) {
                console.log(`Found IMDB ID: ${firstMatch.id} (${firstMatch.l})`);
                return firstMatch.id;
            }
        }
        console.log('No IMDB ID found');
        return null;
    } catch (error) {
        console.error('Error searching IMDB:', error);
        return null;
    }
}

findImdbId('Avengers Endgame 2019 ORG Hindi');
