// Pagina de ventas con el total vendido y exportación.

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import { formatoPesos } from "../../utils/formato";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Select from "../../components/ui/Select";
import Table from "../../components/ui/Table";
import ExportButton from "../../components/common/ExportButton";

const PERIODOS = [
    { valor: "diario", texto: "Hoy" },
    { valor: "semanal", texto: "Esta semana" },
    { valor: "mensual", texto: "Este mes" },
];

export default function ReporteVentas() {
    const [periodo, setPeriodo] = useState("diario");
    const ruta = "/reportes/ventas?periodo=" + periodo;
    const { datos, cargando, error } = useApi(() => api.get(ruta), [periodo]);
    const columnas = [
        { clave: "fecha", titulo: "Fecha" },
        { clave: "ventas", titulo: "Ventas" },
        {
            clave: "total",
            titulo: "Total",
            render: (f) => formatoPesos(f.total),
        },
    ];
    return (
        <Card titulo="Reporte de ventas">
            <Select
                etiqueta="Periodo"
                textoVacio="Hoy"
                opciones={PERIODOS}
                value={periodo}
                onChange={(e) => setPeriodo(e.target.value || "diario")}
            />
            <ExportButton ruta={ruta} nombre="reporte-de-ventas" />
            <Carga cargando={cargando && !datos} error={error}>
                <Table
                    columnas={columnas}
                    filas={datos?.filas ?? []}
                    vacio="No hay ventas en este periodo."
                />
                <p className="total">
                    {datos?.cantidad_ventas} ventas · Total:{" "}
                    {formatoPesos(datos?.total ?? 0)}
                </p>
            </Carga>
        </Card>
    );
}

