using { my.validador as my } from '../db/schems.cds';

// Traemos el contrato de la API de SAP
using { CE_PURCHASEREQUISITION_0001 as external } from './external/CE_PURCHASEREQUISITION_0001';

service PresupuestoService {
    entity Presupuestos as projection on my.Presupuestos;
// Proyectamos la cabecera de la requisición
    entity SolicitudesCompra as projection on external.PurchaseReqn {
        key PurchaseRequisition,
        PurchaseRequisitionType,
        // Redirigimos la relación hacia nuestra proyección local de ítems
        _PurchaseRequisitionItem : redirected to SolicitudesItems 
            on _PurchaseRequisitionItem.PurchaseRequisition = PurchaseRequisition
    };
    // Proyectamos los ítems de la requisición
        entity SolicitudesItems as projection on external.PurchaseReqnItem {
        *, 
        _PurReqn : Association to SolicitudesCompra on _PurReqn.PurchaseRequisition = PurchaseRequisition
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
