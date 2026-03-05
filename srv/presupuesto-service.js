const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
    const { Presupuestos } = this.entities;
    // Nos conectamos a la API externa real
    const exterior = await cds.connect.to('CE_PURCHASEREQUISITION_0001');

    // 1. ANTES de crear: Validar Presupuesto
    this.before('CREATE', 'SolicitudesCompra', async (req) => {
        const depto = req.data.Departamento;
        const montoRequerido = 2500; // Simulado por ahora

        if (!depto) return req.error(400, 'Debes enviar el campo Departamento.');

        const presupuesto = await SELECT.one.from(Presupuestos).where({ departamento: depto });
        if (!presupuesto) return req.error(404, `Departamento "${depto}" sin presupuesto.`);

        const disponible = presupuesto.presupuestoTotal - presupuesto.consumido;
        if (montoRequerido > disponible) return req.error(400, `⚠️ Presupuesto insuficiente en ${depto}.`);
        
        // ¡Magia! Borramos el campo inventado para que SAP no lo vea y se enoje
        delete req.data.Departamento; 
    });

    // 2. EN LUGAR de guardar en local: Delegar a SAP S/4HANA
    this.on('CREATE', 'SolicitudesCompra', async (req) => {
        console.log("✈️ Presupuesto aprobado. Enviando a SAP S/4HANA...");
        // Reenviamos la petición real al sistema externo
        return exterior.run(req.query);
    });
});
