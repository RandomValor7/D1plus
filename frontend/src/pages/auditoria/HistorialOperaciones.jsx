// Pagina de historial de ventas, pedidos y devoluciones (RF38 y RF39).

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import SearchFilter from "../../components/ui/SearchFilter";
import Select from "../../components/ui/Select";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";

const TIPOS = ["Venta", "Pedido", "Devolucion"];

export default function HistorialOperaciones() {
    const [busqueda, setBusqueda] = useState("");
    const [tipo, setTipo] = useState("");
    const { datos, cargando, error } = useApi(
        () => api.get("/historial/operaciones?tipo=" + tipo),
        [tipo]
    );
    // La referencia es el número: se busca por tipo y número
    const texto = busqueda.toLowerCase();
    const filas = (datos ?? []).filter((h) =>
        (h.tipo + " #" + h.referencia).toLowerCase().includes(texto)
    );
    const columnas = [
        { clave: "tipo", titulo: "Tipo" },
        { clave: "referencia", titulo: "Referencia" },
        { clave: "fecha", titulo: "Fecha" },
        { clave: "usuario", titulo: "Usuario" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (h) => <StatusBadge estado={h.estado} />,
        },
    ];
    return (
        <Card titulo="Historial de ventas, pedidos y devoluciones">
            <SearchFilter
                valor={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar por tipo o número..."
            >
                <Select
                    etiqueta="Tipo"
                    textoVacio="Todos"
                    opciones={TIPOS}
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                />
            </SearchFilter>
            <Carga cargando={cargando && !datos} error={error}>
                <Table columnas={columnas} filas={filas} />
            </Carga>
        </Card>
    );
}
