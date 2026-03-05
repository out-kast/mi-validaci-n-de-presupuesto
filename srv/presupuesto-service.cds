using { my.validador as my } from '../db/schems.cds';
using { CE_PURCHASEREQUISITION_0001 as external } from './external/CE_PURCHASEREQUISITION_0001';

// 1. EXTENDEMOS la API externa para que acepte nuestro campo en la cabecera
extend external.PurchaseReqn with {
    Departamento : String(100);
}

service PresupuestoService {
    entity Presupuestos as projection on my.Presupuestos;
    entity SolicitudesCompra as projection on external.PurchaseReqn {
        *,            // ← ¡Acepta todos los campos oficiales de SAP!
        Departamento  // ← Y sigue aceptando mi campo local inyectado
    };

}


annotate PresupuestoService.Presupuestos with @(
    UI.LineItem : [
        { $Type: 'UI.DataField', Value: departamento },
        { $Type: 'UI.DataField', Value: presupuestoTotal },
        { $Type: 'UI.DataField', Value: consumido },
        { $Type: 'UI.DataField', Value: moneda }
    ]
);
