const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
    const { Presupuestos } = this.entities;

    this.before('CREATE', 'SolicitudesCompra', async (req) => {
        const data = req.data;

        // 1. Leer ítems del payload (vienen como array en _PurchaseRequisitionItem)
        const items = data._PurchaseRequisitionItem || [];

        if (items.length === 0) {
            return req.error(400, 'La solicitud debe tener al menos un ítem.');
        }

        // 2. Tomar el CostCenter del primer ítem
        const depto = items[0].CostCenter;
        if (!depto) {
            return req.error(400, 'El ítem debe especificar un CostCenter (departamento).');
        }

        // 3. Calcular el monto total: cantidad × precio
        const montoRequerido = items.reduce((total, item) => {
            return total + (Number(item.RequestedQuantity || 0) * Number(item.PurchaseRequisitionPrice || 0));
        }, 0);

        console.log(`🔍 Validando: Departamento=${depto}, Monto=${montoRequerido}`);

        // 4. Consultar presupuesto local
        const presupuesto = await SELECT.one.from(Presupuestos).where({ departamento: depto });

        if (!presupuesto) {
            return req.error(404, `El departamento "${depto}" no tiene presupuesto asignado.`);
        }

        const disponible = presupuesto.presupuestoTotal - presupuesto.consumido;
        if (montoRequerido > disponible) {
            return req.error(400, 
                `⚠️ Presupuesto insuficiente en "${depto}". Disponible: ${disponible}, Solicitado: ${montoRequerido}`
            );
        }

        console.log(`✅ Aprobado. Disponible: ${disponible}, Solicitado: ${montoRequerido}`);
    });
});
