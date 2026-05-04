const fs = require('fs');
const path = require('path');

const ARTIST_SEP = ' | Artist: ';
const TITLE_MARKER = ' - 🎨 ';

/**
 * Парсит txt из PictureBankAPI: строка URL, затем « - 🎨 » заголовок, затем « | Artist: » имя.
 * Продолжения без https (переносы внутри описания) склеиваются с предыдущей строкой.
 */
function parseGalleryImagesFile(fileName) {
    const filePath = path.join(__dirname, 'data', fileName);
    if (!fs.existsSync(filePath)) {
        throw new Error(`Файл коллекции не найден: ${filePath}`);
    }
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    const rows = [];
    let buffer = [];

    function flushBuffer() {
        if (buffer.length === 0) return;
        const combined = buffer.join(' ').trim();
        buffer = [];
        const splitIdx = combined.indexOf(TITLE_MARKER);
        if (splitIdx === -1) return;
        const url = combined.slice(0, splitIdx).trim();
        if (!url.startsWith('https://')) return;
        const titleStart = splitIdx + TITLE_MARKER.length;
        const ai = combined.lastIndexOf(ARTIST_SEP);
        if (ai === -1 || ai < titleStart) return;
        let title = combined.slice(titleStart, ai).trim() || 'Untitled';
        if (title.length > 180) title = title.substring(0, 180);
        const artist = combined.slice(ai + ARTIST_SEP.length).trim() || 'Unknown';
        rows.push({ url, title, artist });
    }

    for (const line of lines) {
        const t = line.trim();
        if (!t || t.startsWith('#')) continue;
        if (t.startsWith('https://')) {
            flushBuffer();
            buffer.push(t);
        } else if (buffer.length) {
            buffer.push(t);
        }
    }
    flushBuffer();
    return rows;
}

module.exports = { parseGalleryImagesFile };
