'use strict';

const { createApp } = require('./src/app');

const PORT = process.env.PORT ?? 3000;
const app  = createApp();

app.listen(PORT, () => {
    console.log(`HelpDesk running at http://localhost:${PORT}`);
    console.log(`Press Ctrl+C to stop.`);
});
