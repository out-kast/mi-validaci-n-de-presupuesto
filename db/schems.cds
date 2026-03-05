namespace my.validador;

entity Presupuestos {
    key ID              : UUID;
    departamento        : String(100);
    presupuestoTotal    : Decimal(15,2);
    consumido           : Decimal(15,2);
    moneda              : String(3) default 'USD';
}