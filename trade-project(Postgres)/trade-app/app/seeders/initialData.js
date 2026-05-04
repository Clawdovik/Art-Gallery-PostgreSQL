// app/seeders/initialData.js
const db = require('../models');
const bcrypt = require('bcrypt');

// Массив с данными из вашего файла (100 картин с названиями и художниками)
const picturesData = [
    {
        url: "https://images.unsplash.com/photo-1600709052993-2b97632f3549?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxfHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "brown and white concrete building",
        artist: "Mnica"
    },
    {
        url: "https://images.unsplash.com/photo-1740598307395-3ccc0ec28a28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyfHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "A breathtaking view of the Julia and Hans Rausing Room inside The National Gallery in London",
        artist: "Brett Wharton"
    },
    {
        url: "https://images.unsplash.com/photo-1766950136520-8165bb4b8b28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzfHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate ceiling fresco with mythological figures and biblical scenes",
        artist: "Stanisław Lul"
    },
    {
        url: "https://images.unsplash.com/photo-1572625259591-a99f7ff63a9e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Man and Renaissance",
        artist: "David Matos"
    },
    {
        url: "https://images.unsplash.com/photo-1773304292149-1d721aa70346?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "People admire a renaissance painting in a museum",
        artist: "Chelaxy Designs"
    },
    {
        url: "https://images.unsplash.com/photo-1767037449258-568e2d459138?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw2fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate gilded ceiling with painted murals and sculptures",
        artist: "João Rodrigues"
    },
    {
        url: "https://images.unsplash.com/photo-1762118777865-98e2132e4370?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw3fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Madonna and Child with Four Saints",
        artist: "The Walters Art Museum"
    },
    {
        url: "https://images.unsplash.com/photo-1568578221507-2508a6c69065?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw4fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mona Lisa",
        artist: "Rumman Amin"
    },
    {
        url: "https://images.unsplash.com/photo-1763792334906-70a24d373140?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw5fHxjbGFzc2ljYWwlMjBwYWludGluZ3MlMjByZW5haXNzYW5jZXxlbnwwfDB8fHwxNzczNjcxNDA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "People viewing a painting in a museum",
        artist: "Theo Laflamme"
    },
    {
        url: "https://images.unsplash.com/photo-1760292423020-e474953b1429?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Scène de carnaval",
        artist: "The New York Public Library"
    },
    {
        url: "https://images.unsplash.com/photo-1760892088589-6b630e4d63ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate baroque ceiling fresco with cherubs and figures",
        artist: "Cristian Pineda"
    },
    {
        url: "https://images.unsplash.com/photo-1685376835971-4ff1bfb3f77a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The amazing Santa Maria del Fiore of Florence",
        artist: "Kristijan Arsov"
    },
    {
        url: "https://images.unsplash.com/photo-1627832378694-3b8018d5b0dc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxM3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "brown and white round ceiling",
        artist: "Matijn Palings"
    },
    {
        url: "https://images.unsplash.com/photo-1697363758650-442faedebb65?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "a large painting on the ceiling of a building",
        artist: "Albert Canite"
    },
    {
        url: "https://images.unsplash.com/photo-1758683522738-106d6ed3b302?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Basilica di Santa Maria Maggiore interior",
        artist: "Casey Lovegrove"
    },
    {
        url: "https://images.unsplash.com/photo-1760383684386-243657a41fa7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate ceiling with frescoes and a sunlit oval window",
        artist: "Kseniia Zapiatkina"
    },
    {
        url: "https://images.unsplash.com/photo-1773475858908-4b76c1453a6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxN3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Classic painting by Karl Bryullov",
        artist: "Egor Myznik"
    },
    {
        url: "https://images.unsplash.com/photo-1764509581436-dbdc246659c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxOHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Photographed on October 3, 2018",
        artist: "Sui Xu"
    },
    {
        url: "https://images.unsplash.com/photo-1764507024591-1f1f94d0c291?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxOXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Photographed on October 2, 2018",
        artist: "Sui Xu"
    },
    {
        url: "https://images.unsplash.com/photo-1743963923598-06cbee293232?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Missa de Bolsena (pormenor)",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1565472459197-82ba571cc915?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The Louvre",
        artist: "Daniel Gregoire"
    },
    {
        url: "https://images.unsplash.com/photo-1773304292107-2b75504f43f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate painted ceiling with intricate biblical scenes",
        artist: "Chelaxy Designs"
    },
    {
        url: "https://images.unsplash.com/photo-1768481498978-25ac2b210b35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyM3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "People observe a circular painting in a dimly lit museum",
        artist: "S K"
    },
    {
        url: "https://images.unsplash.com/photo-1763792334909-d5397700f838?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Sistine chapel ceiling frescoes with architectural details",
        artist: "Theo Laflamme"
    },
    {
        url: "https://images.unsplash.com/photo-1760292422982-1184dd6be70c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Aurora",
        artist: "The New York Public Library"
    },
    {
        url: "https://images.unsplash.com/photo-1761263225565-d3f160840d74?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Szent István Bazilika, Budapest (2025)",
        artist: "Shinzan Murray"
    },
    {
        url: "https://images.unsplash.com/photo-1760029981432-a21d515d9a6a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyN3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Man looking at a large historical drawing",
        artist: "Kseniia Zapiatkina"
    },
    {
        url: "https://images.unsplash.com/photo-1493564832173-630cc9e0765d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyOHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mona Lisa being admired",
        artist: "Juan Di Nella"
    },
    {
        url: "https://images.unsplash.com/photo-1618023683510-45ea230cb028?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyOXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Follow my Instagram: @hester_photo",
        artist: "Hester Qiang"
    },
    {
        url: "https://images.unsplash.com/photo-1577807542304-cb829907713f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwNnww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Louvre 1980, Mona Lisa",
        artist: "Jacques Bopp"
    },
    {
        url: "https://images.unsplash.com/photo-1568022858251-cab30daeb996?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mona Lisa being besieged by hundreds of Tourists",
        artist: "Mika Baumeister"
    },
    {
        url: "https://images.unsplash.com/photo-1764509985836-bdc01ae10d45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The Laocoon in the Uffizi Gallery",
        artist: "Sui Xu"
    },
    {
        url: "https://images.unsplash.com/photo-1760647757593-eb30859c7799?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzM3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate dome ceiling with detailed frescoes and golden accents",
        artist: "Pieter Benedictus"
    },
    {
        url: "https://images.unsplash.com/photo-1697360855480-3d223c711f97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "a group of statues in a room with paintings on the wall",
        artist: "Albert Canite"
    },
    {
        url: "https://images.unsplash.com/photo-1772207112422-e48e8b6151cc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Vintage Vespas parked against a weathered ochre wall",
        artist: "Roman Vasylovskyi"
    },
    {
        url: "https://images.unsplash.com/photo-1746611339804-08befa5dc3a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNnx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Intricate ceiling frescos adorn an arched walkway",
        artist: "Snap Wander"
    },
    {
        url: "https://images.unsplash.com/photo-1762541235092-e03746aba8be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzN3x8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Marble sculpture of a muscular man in a museum",
        artist: "Tammy Perla"
    },
    {
        url: "https://images.unsplash.com/photo-1761559949317-b4ce466aba97?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzOHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Michelangelo's david statue in a museum",
        artist: "Tímea Vízi"
    },
    {
        url: "https://images.unsplash.com/photo-1697363717000-5b6d8fe70e09?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzOXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "a statue of a man standing in front of a window",
        artist: "Albert Canite"
    },
    {
        url: "https://images.unsplash.com/photo-1773304292246-26e34930deb6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0MHx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate painted dome ceiling with intricate details",
        artist: "Chelaxy Designs"
    },
    {
        url: "https://images.unsplash.com/photo-1761427173025-399a29c17b1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0MXx8Y2xhc3NpY2FsJTIwcGFpbnRpbmdzJTIwcmVuYWlzc2FuY2V8ZW58MHwwfHx8MTc3MzY3MTQwN3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Ornate ceiling with painted frescoes and wooden beams",
        artist: "Kseniia Zapiatkina"
    },
    {
        url: "https://images.unsplash.com/photo-1773475858908-4b76c1453a6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxfHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Classic painting by Karl Bryullov",
        artist: "Egor Myznik"
    },
    {
        url: "https://images.unsplash.com/photo-1760321120036-9492e0df1170?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyfHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Painting of vincent van gogh on display",
        artist: "Vida Huang"
    },
    {
        url: "https://images.unsplash.com/photo-1761334859603-65988f93db38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzfHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Bust of Emperor Napoleon Bonaparte",
        artist: "Nathan Cima"
    },
    {
        url: "https://images.unsplash.com/photo-1762117499214-47da6814b27a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0fHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Toilet of Helen, La Belle Hélène",
        artist: "The Walters Art Museum"
    },
    {
        url: "https://images.unsplash.com/photo-1761334859880-edf63f91897b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1fHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Emperor Napoleon Bonapart statue in the Louvre",
        artist: "Nathan Cima"
    },
    {
        url: "https://images.unsplash.com/photo-1758522277297-e7c5c327fd4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw2fHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Close-up of Sculptor creating sculpture of woman's face",
        artist: "Vitaly Gariev"
    },
    {
        url: "https://images.unsplash.com/photo-1694447971116-432af3e04d83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw3fHxwb3J0cmFpdCUyMGFydCUyMG1hc3RlcnBpZWNlfGVufDB8MHx8fDE3NzM2NzE0MTB8MA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Cherry Tomatoes Serenade: A Symphony of Reds and Blues",
        artist: "Raju Reddy"
    },
    {
        url: "https://images.unsplash.com/photo-1684410008411-6ccac995726d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxfHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Pink Terraces, 1886, Auckland",
        artist: "Museum of New Zealand Te Papa Tongarewa"
    },
    {
        url: "https://images.unsplash.com/photo-1694636941182-9e9fd8b3edb5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyfHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Reedy Mere And Sunlit Hills",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1700405495181-d1c864ab705a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzfHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with a Castle. Study",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700405495207-3f87da07c1c7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape Sketch",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1694637110469-30c67b98acf8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Snowdon",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1694156843309-73556f111ead?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw2fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Across the Firth of Thames",
        artist: "Museum of New Zealand Te Papa Tongarewa"
    },
    {
        url: "https://images.unsplash.com/photo-1700404243757-8b976ea53f7a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw3fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mountainous Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1694637449902-4144f0f2d45d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw4fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with a Distant View",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1694636941042-0dcb10fa33ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw5fHxsYW5kc2NhcGUlMjBwYWludGluZyUyMG9pbHxlbnwwfDB8fHwxNzczNjcxNDEzfDA&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1688589937138-a8c4dc83ae0a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Hampstead, Stormy Sky",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1700407413528-5814c40b3ad6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Italian Landscape with Draftsman",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1694637110488-1e93798aca1f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxMnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with a Lake and a Walled Town",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1688899094727-c4668dd56604?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxM3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "An Alpine Scene",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1694636941013-ae321271cb09?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Snowdon From Pensarn",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1694637449920-75548055882c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Elan Valley Radnorshire",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1700407413499-8eda6f00b155?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxNnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Brazilian Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404243736-2ab9246c4bdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxN3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with Travellers",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700406628592-283a787e51e0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxOHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with Waterfall from the Canton of Uri, Switzerland",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700405934107-da9697a8afb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwxOXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mountainous Landscape with a Ruin",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1694156844189-5c3da5a758ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Le Parapet, Vence",
        artist: "Museum of New Zealand Te Papa Tongarewa"
    },
    {
        url: "https://images.unsplash.com/photo-1700404246269-582b18b5df6e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with a River and a Castle",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1684410767098-ef2450dde421?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyMnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Iona, 1920-1933, Scotland",
        artist: "Museum of New Zealand Te Papa Tongarewa"
    },
    {
        url: "https://images.unsplash.com/photo-1700404840601-aa97c957e21e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyM3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mountainous Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1688592061729-835eabac74b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape No. 3, Cash Entry Mines, New Mexico",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1688900418416-a04ab6eac16f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "October Day",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1685392199583-2900a67bf1ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyNnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mount Washington, New Hampshire",
        artist: "The Cleveland Museum of Art"
    },
    {
        url: "https://images.unsplash.com/photo-1700405934029-5e280b8011ed?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyN3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Bonn am Rhein. Winter Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1688592061713-95f0cf0b39d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyOHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The Last of New England—The Beginning of New Mexico",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1700404245276-d340882233ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwyOXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Winter Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700406631870-4e830f0ac3f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxM3ww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Italian Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1688592061713-95f0cf0b39d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The Last of New England—The Beginning of New Mexico",
        artist: "Art Institute of Chicago"
    },
    {
        url: "https://images.unsplash.com/photo-1700406628790-c7a934a36802?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzMnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Norwegian Mountain Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404839242-6507748904c1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzM3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "River Landscape at Sunset",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700405084620-c366605810a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape from Arles",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700407416063-63a7468f5e4c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape Study",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700405496787-41f9557c1e39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzNnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Brazilian Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700143490829-6eeb404c934f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzN3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Faraos dotter och mosesbarnet",
        artist: "National Historical Museum of Sweden"
    },
    {
        url: "https://images.unsplash.com/photo-1700407415938-1bd94202d99c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzOHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mountainous landscape near Boppard aan de Rijn",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700405934066-773361bb2b93?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHwzOXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape with the Disobedient Prophet",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404837914-4ccd331c508a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0MHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape at Sunset",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404837885-75eb50630ba1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0MXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700143489956-31a7de4dfa0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0Mnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Holländskt vinterlandskap med släd- och skridskoåkande",
        artist: "National Historical Museum of Sweden"
    },
    {
        url: "https://images.unsplash.com/photo-1700405086639-0de719ae023b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0M3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landscape around Levice",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700143487788-eac669235a45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0NHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "The Finding of Moses",
        artist: "National Historical Museum of Sweden"
    },
    {
        url: "https://images.unsplash.com/photo-1700406628644-e89c5ffd10e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0NXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "River Landscape with Boar Hunt",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404243679-dd764b160784?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0Nnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Panoramic Landscape with Tobias and the Angel",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700404837900-2b72cd90f5a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0N3x8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Moonlit Landscape",
        artist: "Europeana"
    },
    {
        url: "https://images.unsplash.com/photo-1700143487803-f4f99a3e8507?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0OHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Landskap",
        artist: "National Historical Museum of Sweden"
    },
    {
        url: "https://images.unsplash.com/photo-1695842585200-7776c111645d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw0OXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Near Balmoral",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1695842585444-4d88a42b7a7b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1MHx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Mountain Stream and Rocks",
        artist: "Birmingham Museums Trust"
    },
    {
        url: "https://images.unsplash.com/photo-1694158127240-c7b80a7dae8b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1MXx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "Pink terraces",
        artist: "Museum of New Zealand Te Papa Tongarewa"
    },
    {
        url: "https://images.unsplash.com/photo-1685392198162-0a613f16237c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w4OTcyNDZ8MHwxfHNlYXJjaHw1Mnx8bGFuZHNjYXBlJTIwcGFpbnRpbmclMjBvaWx8ZW58MHwwfHx8MTc3MzY3MTQxNHww&ixlib=rb-4.1.0&q=80&w=1080",
        title: "An October Day in the White Mountains",
        artist: "The Cleveland Museum of Art"
    }
];

async function seedInitialData() {
    try {
        console.log("🌱 Начинаем глубокое наполнение базы данными...");
        console.log(`📊 Загружено ${picturesData.length} картин из файла`);

        // 1. Создаем авторов (если их нет)
        const uniqueArtists = [...new Set(picturesData.map(p => p.artist))];
        console.log(`🎨 Уникальных художников: ${uniqueArtists.length}`);

        const artistMap = new Map(); // Для хранения соответствия имя -> id
        
        for (const artistName of uniqueArtists) {
            try {
                const [artist, created] = await db.artist.findOrCreate({
                    where: { name: artistName },
                    defaults: { 
                        name: artistName, 
                        bio: `Работы художника представлены в галерее` 
                    }
                });
                artistMap.set(artistName, artist.id);
                if (created) {
                    console.log(`   ✅ Создан художник: ${artistName}`);
                }
            } catch (error) {
                console.log(`   ⚠️ Ошибка при создании художника ${artistName}: ${error.message}`);
            }
        }

        // 2. Создаем пользователей с ЛАТИНСКИМИ именами
        console.log("👤 Создание пользователей...");
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        
        const usersData = [
            { 
                username: 'Admin', 
                password: '111111',
                role: 'admin', 
                balance: 10000000,
                email: 'admin@artgallery.com'
            },
            { 
                username: 'AnnaNovice', 
                password: hashedPassword, 
                role: 'user', 
                balance: 2500,
                email: 'anna@mail.ru'
            },
            { 
                username: 'VasyaCollector', 
                password: hashedPassword, 
                role: 'user', 
                balance: 8000,
                email: 'vasya@mail.ru'
            },
            { 
                username: 'PetrRich', 
                password: hashedPassword, 
                role: 'user', 
                balance: 15000,
                email: 'petr@mail.ru'
            },
            { 
                username: 'ElenaMillionaire', 
                password: hashedPassword, 
                role: 'user', 
                balance: 60000,
                email: 'elena@mail.ru'
            },
            { 
                username: 'IgorOligarch', 
                password: hashedPassword, 
                role: 'user', 
                balance: 120000,
                email: 'igor@mail.ru'
            },
            { 
                username: 'MariaLegend', 
                password: hashedPassword, 
                role: 'user', 
                balance: 500000,
                email: 'maria@mail.ru'
            }
        ];

        const createdUsers = [];
        for (const u of usersData) {
            try {
                const [user, created] = await db.user.findOrCreate({
                    where: { username: u.username },
                    defaults: u
                });
                if (created) {
                    console.log(`   ✅ Создан пользователь: ${u.username} (баланс: ${u.balance} ₽)`);
                } else {
                    console.log(`   📌 Пользователь уже существует: ${u.username}`);
                    await user.update({ balance: u.balance });
                }
                createdUsers.push(user);
            } catch (error) {
                console.log(`   ❌ Ошибка при создании ${u.username}: ${error.message}`);
            }
        }

        // Получаем ID пользователей
        const adminUser = createdUsers.find(u => u.username === 'Admin');
        const anna = createdUsers.find(u => u.username === 'AnnaNovice');
        const vasya = createdUsers.find(u => u.username === 'VasyaCollector');
        const petr = createdUsers.find(u => u.username === 'PetrRich');
        const elena = createdUsers.find(u => u.username === 'ElenaMillionaire');
        const igor = createdUsers.find(u => u.username === 'IgorOligarch');
        const maria = createdUsers.find(u => u.username === 'MariaLegend');

        // 3. Распределение картин по пользователям (ровно 100 штук)
        console.log("🎨 Создание картин из файла...");

        const userPictureCounts = [
            { user: anna, count: 1, name: 'AnnaNovice' },
            { user: vasya, count: 4, name: 'VasyaCollector' },
            { user: petr, count: 10, name: 'PetrRich' },
            { user: elena, count: 20, name: 'ElenaMillionaire' },
            { user: igor, count: 30, name: 'IgorOligarch' },
            { user: maria, count: 35, name: 'MariaLegend' },
            { user: adminUser, count: 0, name: 'Admin' }
        ];

        const totalNeeded = userPictureCounts.reduce((sum, item) => sum + item.count, 0);
        console.log(`   📊 Всего будет создано: ${totalNeeded} картин`);

        let imageIndex = 0;
        let totalCreated = 0;

        for (const { user, count, name } of userPictureCounts) {
            if (!user) {
                console.log(`   ⚠️ Пользователь ${name} не найден, пропускаем`);
                continue;
            }
            
            let createdCount = 0;
            for (let i = 0; i < count && imageIndex < picturesData.length; i++) {
                const pictureInfo = picturesData[imageIndex];
                const artistId = artistMap.get(pictureInfo.artist);
                
                if (!artistId) {
                    console.log(`      ⚠️ Художник ${pictureInfo.artist} не найден, пропускаем картину`);
                    imageIndex++;
                    continue;
                }
                
                try {
                    const pictureData = {
                        title: pictureInfo.title.substring(0, 100), // Обрезаем длинные названия
                        artistId: artistId,
                        userId: user.id,
                        imageUrl: pictureInfo.url,
                        price: Math.floor(1000 + Math.random() * 9000),
                        yieldRate: Math.floor(10 + Math.random() * 90),
                        era: ["Ренессанс", "Барокко", "Импрессионизм", "Постимпрессионизм", "Классицизм", "Современность"][Math.floor(Math.random() * 6)],
                        style: ["Классика", "Модерн", "Абстракция", "Реализм", "Экспрессионизм"][Math.floor(Math.random() * 5)],
                        sizeCategory: ["Стандарт", "Большой формат", "Миниатюра", "Монументальное полотно"][Math.floor(Math.random() * 4)],
                        focusY: 50,
                        description: `Автор: ${pictureInfo.artist}`,
                        onSale: Math.random() > 0.8,
                        lastHarvest: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
                        totalEarned: Math.floor(Math.random() * 1000),
                        timesSold: Math.floor(Math.random() * 3)
                    };

                    await db.picture.findOrCreate({
                        where: { title: pictureData.title, userId: user.id },
                        defaults: pictureData
                    });
                    
                    createdCount++;
                    totalCreated++;
                } catch (error) {
                    console.log(`      ❌ Ошибка при создании картины "${pictureInfo.title}": ${error.message}`);
                }
                imageIndex++;
            }
            if (count > 0) {
                console.log(`   ✅ Пользователю ${name} добавлено ${createdCount} картин`);
            }
        }

        // 4. Создаем достижения (если их нет)
        console.log("🏆 Проверка достижений...");
        
        const achievementsData = [
            { name: 'Начинающий коллекционер', description: 'Купить первую картину', conditionType: 'PICS_COUNT', conditionValue: 1, icon: '🖼️' },
            { name: 'Ценитель искусства', description: 'Купить 5 картин', conditionType: 'PICS_COUNT', conditionValue: 5, icon: '🎨' },
            { name: 'Коллекционер', description: 'Купить 10 картин', conditionType: 'PICS_COUNT', conditionValue: 10, icon: '🏛️' },
            { name: 'Магнат искусства', description: 'Купить 25 картин', conditionType: 'PICS_COUNT', conditionValue: 25, icon: '👑' },
            { name: 'Легендарный коллекционер', description: 'Купить 50 картин', conditionType: 'PICS_COUNT', conditionValue: 50, icon: '💎' },
            { name: 'Первые деньги', description: 'Накопить 1 000 монет', conditionType: 'BALANCE', conditionValue: 1000, icon: '💰' },
            { name: 'Зажиточный', description: 'Накопить 5 000 монет', conditionType: 'BALANCE', conditionValue: 5000, icon: '💵' },
            { name: 'Богач', description: 'Накопить 10 000 монет', conditionType: 'BALANCE', conditionValue: 10000, icon: '💎' },
            { name: 'Миллионер', description: 'Накопить 50 000 монет', conditionType: 'BALANCE', conditionValue: 50000, icon: '🏦' },
            { name: 'Олигарх', description: 'Накопить 100 000 монет', conditionType: 'BALANCE', conditionValue: 100000, icon: '💰💰' }
        ];

        for (const ach of achievementsData) {
            await db.achievement.findOrCreate({
                where: { name: ach.name, conditionType: ach.conditionType },
                defaults: ach
            });
        }

        // 5. Назначаем достижения пользователям
        console.log("🏅 Назначение достижений пользователям...");
        
        const allAchievements = await db.achievement.findAll();
        
        for (const user of createdUsers) {
            if (!user) continue;
            
            const picturesCount = await db.picture.count({ where: { userId: user.id } });
            const balance = Number(user.balance);
            let earnedCount = 0;
            
            console.log(`   📊 ${user.username}: ${picturesCount} картин, ${balance} ₽`);
            
            for (const ach of allAchievements) {
                let shouldHave = false;
                
                if (ach.conditionType === 'PICS_COUNT') {
                    shouldHave = picturesCount >= Number(ach.conditionValue);
                } else if (ach.conditionType === 'BALANCE') {
                    shouldHave = balance >= Number(ach.conditionValue);
                }
                
                if (shouldHave) {
                    const hasAchievement = await db.sequelize.query(
                        `SELECT * FROM user_achievements WHERE "userId" = :userId AND "achievementId" = :achievementId`,
                        {
                            replacements: { userId: user.id, achievementId: ach.id },
                            type: db.sequelize.QueryTypes.SELECT
                        }
                    );
                    
                    if (hasAchievement.length === 0) {
                        await db.sequelize.query(
                            `INSERT INTO user_achievements ("userId", "achievementId", "createdAt", "updatedAt") 
                             VALUES (:userId, :achievementId, NOW(), NOW())`,
                            {
                                replacements: { userId: user.id, achievementId: ach.id },
                                type: db.sequelize.QueryTypes.INSERT
                            }
                        );
                        console.log(`      🏆 ${user.username} получил достижение: ${ach.name}`);
                        earnedCount++;
                    }
                }
            }
            
            if (earnedCount > 0) {
                console.log(`   ✅ ${user.username} получил ${earnedCount} новых достижений!`);
            }
        }

        console.log("✅ База успешно наполнена данными!");
        console.log("📊 ИТОГОВАЯ СТАТИСТИКА:");
        console.log(`   👤 Пользователей: ${createdUsers.length}`);
        console.log(`   🎨 Картин создано: ${totalCreated} из ${picturesData.length}`);
        console.log(`   🏆 Достижений: ${achievementsData.length}`);
        
    } catch (error) {
        console.error("❌ Ошибка при наполнении базы:", error);
    }
}

module.exports = seedInitialData;