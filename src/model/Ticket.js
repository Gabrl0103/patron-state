'use strict';

const { OpenState } = require('../state/ConcreteStates');
const { randomUUID } = require('crypto');

const Priority = Object.freeze({
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    CRITICAL: 'CRITICAL'
});

const LOG_FORMATTER = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
});

class Ticket {
    #id;
    #title;
    #description;
    #priority;
    #reportedBy;
    #createdAt;
    #assignedAgent;
    #resolution;
    #pendingQuestion;
    #currentState;
    #activityLog;

    constructor(title, description, priority, reportedBy) {
        this.#id            = randomUUID().replace(/-/g, '').substring(0, 8).toUpperCase();
        this.#title         = title;
        this.#description   = description;
        this.#priority      = priority;
        this.#reportedBy    = reportedBy;
        this.#createdAt     = new Date();
        this.#assignedAgent = null;
        this.#resolution    = null;
        this.#pendingQuestion = null;
        this.#activityLog   = [];
        this.#currentState  = new OpenState();
        this.addLog(`Ticket created by: ${reportedBy}`);
    }

    assign(agentName)               { this.#currentState.assign(this, agentName); }
    requestCustomerInfo(question)   { this.#currentState.requestCustomerInfo(this, question); }
    customerResponded(response)     { this.#currentState.customerResponded(this, response); }
    resolve(resolution)             { this.#currentState.resolve(this, resolution); }
    close()                         { this.#currentState.close(this); }
    reopen()                        { this.#currentState.reopen(this); }

    addLog(message) {
        const timestamp = LOG_FORMATTER.format(new Date()).replace(',', '');
        this.#activityLog.push(`[${timestamp}] [${this.#currentState.getStateName()}] ${message}`);
    }

    setState(state) { this.#currentState = state; }
    setAssignedAgent(v) { this.#assignedAgent = v; }
    setResolution(v) { this.#resolution = v; }
    setPendingQuestion(v) { this.#pendingQuestion = v; }

    get id()              { return this.#id; }
    get title()           { return this.#title; }
    get description()     { return this.#description; }
    get priority()        { return this.#priority; }
    get reportedBy()      { return this.#reportedBy; }
    get createdAt()       { return this.#createdAt; }
    get assignedAgent()   { return this.#assignedAgent; }
    get resolution()      { return this.#resolution; }
    get pendingQuestion() { return this.#pendingQuestion; }
    get currentStateName(){ return this.#currentState.getStateName(); }
    get activityLog()     { return [...this.#activityLog]; }
}

module.exports = { Ticket, Priority };
