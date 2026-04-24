'use strict';

const { Ticket, Priority } = require('../model/Ticket');

class TicketService {
    #store = new Map();

    create(title, description, priority, reportedBy) {
        const ticket = new Ticket(title, description, priority, reportedBy);
        this.#store.set(ticket.id, ticket);
        return ticket;
    }

    findById(id) {
        return this.#store.get(id.toUpperCase()) ?? null;
    }

    getOrThrow(id) {
        const ticket = this.findById(id);
        if (!ticket) {
            const err = new Error(`Ticket not found: ${id}`);
            err.statusCode = 404;
            throw err;
        }
        return ticket;
    }

    findAll() {
        return [...this.#store.values()];
    }

    toResponse(ticket) {
        return {
            id:              ticket.id,
            title:           ticket.title,
            description:     ticket.description,
            priority:        ticket.priority,
            state:           ticket.currentStateName,
            reportedBy:      ticket.reportedBy,
            assignedAgent:   ticket.assignedAgent,
            resolution:      ticket.resolution,
            pendingQuestion: ticket.pendingQuestion,
            createdAt:       ticket.createdAt,
            activityLog:     ticket.activityLog,
            availableActions: this.#resolveAvailableActions(ticket)
        };
    }

    toSummary() {
        const all = this.findAll();
        const count = (state) => all.filter(t => t.currentStateName === state).length;
        return {
            total:           all.length,
            open:            count('OPEN'),
            inProgress:      count('IN_PROGRESS'),
            pendingCustomer: count('PENDING_CUSTOMER'),
            resolved:        count('RESOLVED'),
            closed:          count('CLOSED'),
            tickets:         all.map(t => this.toResponse(t))
        };
    }

    loadDemoData() {
        this.#store.clear();

        const t1 = this.create(
            'Cliente VPN falla al iniciar en Windows 11 tras actualización KB5034123',
            'Tras instalar la actualización KB5034123, el cliente VPN corporativo GlobalProtect 6.1 falla al arrancar. Afecta a 12 usuarios del departamento de finanzas.',
            Priority.HIGH, 'carlos.mendez@empresa.com'
        );
        t1.assign('Laura Jiménez');
        t1.requestCustomerInfo('¿Cuál es el número de compilación exacto de GlobalProtect instalado?');
        t1.customerResponded('Versión 6.1.4-21 compilación 2023.1102');
        t1.resolve('Se revirtió KB5034123 con la herramienta de limpieza de Windows Update. Se reinstalo GlobalProtect 6.2.0.');
        t1.close();

        const t2 = this.create(
            'Buzón compartido no sincroniza en Outlook para Mac',
            'El buzón compartido finanzas@empresa.com dejó de sincronizar hace 3 días en Outlook 16.82 para macOS Sonoma.',
            Priority.MEDIUM, 'ana.torres@empresa.com'
        );
        t2.assign('Diego Restrepo');
        t2.resolve('Se eliminó y volvió a agregar la cuenta del buzón compartido en la configuración de Outlook.');
        t2.reopen();

        const t3 = this.create(
            'Códigos de doble factor de autenticación no llegan por SMS',
            'Los códigos SMS de 2FA no se reciben. El 2FA por correo funciona correctamente. Afecta el acceso al sistema ERP para 3 usuarios.',
            Priority.CRITICAL, 'javier.mora@empresa.com'
        );
        t3.assign('Sofía Castillo');
        t3.requestCustomerInfo('¿El problema afecta solo a tu número personal o también al número de respaldo registrado?');

        this.create(
            'Impresora fuera de línea tras reconfiguración de red',
            'La HP LaserJet Pro M404dn aparece como desconectada después de la migración de subred realizada el viernes pasado.',
            Priority.LOW, 'roberto.silva@empresa.com'
        );

        const t5 = this.create(
            'Cuenta de Active Directory bloqueada tras restablecimiento de contraseña',
            'La cuenta del usuario se bloquea inmediatamente después del restablecimiento de contraseña iniciado por IT. No puede iniciar sesión en el dominio.',
            Priority.HIGH, 'lucia.garzon@empresa.com'
        );
        t5.assign('María López');
        t5.resolve('Las credenciales en caché del dispositivo iOS activaron la política de bloqueo. Se limpiaron las credenciales. Cuenta desbloqueada.');
    }

    #resolveAvailableActions(ticket) {
        const map = {
            OPEN:             ['assign'],
            IN_PROGRESS:      ['assign', 'requestCustomerInfo', 'resolve'],
            PENDING_CUSTOMER: ['assign', 'requestCustomerInfo', 'customerResponded'],
            RESOLVED:         ['close', 'reopen'],
            CLOSED:           ['reopen']
        };
        return map[ticket.currentStateName] ?? [];
    }
}

module.exports = { TicketService };
