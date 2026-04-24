'use strict';

class InvalidTransitionError extends Error {
    constructor(action, currentState) {
        super(`Cannot perform '${action}' when ticket is in state: ${currentState}`);
        this.name = 'InvalidTransitionError';
        this.statusCode = 409;
    }
}

module.exports = { InvalidTransitionError };
