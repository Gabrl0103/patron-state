'use strict';

const { TicketState } = require('./TicketState');

class OpenState extends TicketState {
    assign(ticket, agentName) {
        ticket.setAssignedAgent(agentName);
        ticket.addLog(`Ticket assigned to agent: ${agentName}`);
        ticket.setState(new InProgressState());
    }

    getStateName() { return 'OPEN'; }
}

class InProgressState extends TicketState {
    assign(ticket, agentName) {
        ticket.setAssignedAgent(agentName);
        ticket.addLog(`Ticket reassigned to: ${agentName}`);
    }

    requestCustomerInfo(ticket, question) {
        ticket.setPendingQuestion(question);
        ticket.addLog(`Customer info requested: ${question}`);
        ticket.setState(new PendingCustomerState());
    }

    resolve(ticket, resolution) {
        ticket.setResolution(resolution);
        ticket.addLog(`Ticket resolved: ${resolution}`);
        ticket.setState(new ResolvedState());
    }

    getStateName() { return 'IN_PROGRESS'; }
}

class PendingCustomerState extends TicketState {
    assign(ticket, agentName) {
        ticket.setAssignedAgent(agentName);
        ticket.addLog(`Ticket reassigned while awaiting customer: ${agentName}`);
    }

    requestCustomerInfo(ticket, question) {
        ticket.setPendingQuestion(question);
        ticket.addLog(`Pending question updated: ${question}`);
    }

    customerResponded(ticket, response) {
        ticket.addLog(`Customer responded: ${response}`);
        ticket.setPendingQuestion(null);
        ticket.setState(new InProgressState());
    }

    getStateName() { return 'PENDING_CUSTOMER'; }
}

class ResolvedState extends TicketState {
    close(ticket) {
        ticket.addLog('Ticket confirmed and closed by customer.');
        ticket.setState(new ClosedState());
    }

    reopen(ticket) {
        ticket.setResolution(null);
        ticket.addLog('Ticket reopened — resolution rejected by customer.');
        ticket.setState(new InProgressState());
    }

    getStateName() { return 'RESOLVED'; }
}

class ClosedState extends TicketState {
    reopen(ticket) {
        ticket.setResolution(null);
        ticket.addLog('Closed ticket reopened for further investigation.');
        ticket.setState(new OpenState());
    }

    getStateName() { return 'CLOSED'; }
}

module.exports = { OpenState, InProgressState, PendingCustomerState, ResolvedState, ClosedState };
