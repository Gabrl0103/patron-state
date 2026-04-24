'use strict';

const { InvalidTransitionError } = require('./InvalidTransitionError');

class TicketState {
    assign(_ticket, _agentName) { throw new InvalidTransitionError('assign', this.getStateName()); }
    requestCustomerInfo(_ticket, _question) { throw new InvalidTransitionError('requestCustomerInfo', this.getStateName()); }
    customerResponded(_ticket, _response) { throw new InvalidTransitionError('customerResponded', this.getStateName()); }
    resolve(_ticket, _resolution) { throw new InvalidTransitionError('resolve', this.getStateName()); }
    close(_ticket) { throw new InvalidTransitionError('close', this.getStateName()); }
    reopen(_ticket) { throw new InvalidTransitionError('reopen', this.getStateName()); }
    getStateName() { throw new Error('getStateName() must be implemented'); }
}

module.exports = { TicketState };
