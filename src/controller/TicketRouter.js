'use strict';

const { Router } = require('express');
const { Priority } = require('../model/Ticket');

function createTicketRouter(ticketService) {
    const router = Router();

    router.get('/', (_req, res) => {
        res.json(ticketService.toSummary());
    });

    router.get('/:id', (req, res) => {
        const ticket = ticketService.getOrThrow(req.params.id);
        res.json(ticketService.toResponse(ticket));
    });

    router.post('/', (req, res) => {
        const { title, description, priority, reportedBy } = req.body;
        validateRequired({ title, description, priority, reportedBy });
        validatePriority(priority);
        validateEmail(reportedBy);
        const ticket = ticketService.create(title, description, priority, reportedBy);
        res.status(201).json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/assign', (req, res) => {
        const { agentName } = req.body;
        validateRequired({ agentName });
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.assign(agentName);
        res.json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/request-info', (req, res) => {
        const { text } = req.body;
        validateRequired({ text });
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.requestCustomerInfo(text);
        res.json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/customer-responded', (req, res) => {
        const { text } = req.body;
        validateRequired({ text });
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.customerResponded(text);
        res.json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/resolve', (req, res) => {
        const { text } = req.body;
        validateRequired({ text });
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.resolve(text);
        res.json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/close', (req, res) => {
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.close();
        res.json(ticketService.toResponse(ticket));
    });

    router.patch('/:id/reopen', (req, res) => {
        const ticket = ticketService.getOrThrow(req.params.id);
        ticket.reopen();
        res.json(ticketService.toResponse(ticket));
    });

    router.post('/demo', (_req, res) => {
        ticketService.loadDemoData();
        res.json(ticketService.toSummary());
    });

    return router;
}

function validateRequired(fields) {
    for (const [key, value] of Object.entries(fields)) {
        if (!value || String(value).trim() === '') {
            const err = new Error(`Field '${key}' is required`);
            err.statusCode = 400;
            throw err;
        }
    }
}

function validatePriority(priority) {
    const valid = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    if (!valid.includes(priority)) {
        const err = new Error(`Invalid priority. Must be one of: ${valid.join(', ')}`);
        err.statusCode = 400;
        throw err;
    }
}

function validateEmail(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        const err = new Error('reportedBy must be a valid email address');
        err.statusCode = 400;
        throw err;
    }
}

module.exports = { createTicketRouter };
