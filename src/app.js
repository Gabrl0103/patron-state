'use strict';

const express = require('express');
const path    = require('path');
const { TicketService }    = require('./service/TicketService');
const { createTicketRouter } = require('./controller/TicketRouter');
const { InvalidTransitionError } = require('./state/InvalidTransitionError');

function createApp() {
    const app           = express();
    const ticketService = new TicketService();

    app.use(express.json());
    app.use(express.static(path.join(__dirname, '..', 'public')));

    app.use('/api/tickets', createTicketRouter(ticketService));

    app.get('/', (_req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    });

    app.use((err, _req, res, _next) => {
        const status = err.statusCode ?? 500;
        res.status(status).json({ error: err.message });
    });

    return app;
}

module.exports = { createApp };
