// Pagina de registro de auditoría de las acciones de los usuarios con búsqueda (RF37).
//Lista lo que registra la auditoría automática, con el nombre del usuario.

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import SearchFilter from "../../components/ui/SearchFilter";
import Table from "../../components/ui/Table";

const COLUMNAS = [
    { clave: "fecha", titulo: "Fecha" },
    { clave: "usuario", titulo: "Usuario" },
    { clave: "accion", titulo: "Acción" },
    { clave: "descripcion", titulo: "Descripción" },
];

export default function RegistroAuditoria() {
    const { datos, cargando, error } = useApi(() => api.get("/auditorias"));
    const [busqueda, setBusqueda] = useState("");
    const texto = busqueda.toLowerCase();
    const filas = (datos ?? []).filter(
        (a) =>
            a.usuario.toLowerCase().includes(texto) ||
            a.accion.toLowerCase().includes(texto)
    );
    return (
        <Card titulo="Registro de auditoría">
            <SearchFilter
                valor={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar por usuario o acción..."
            />
            <Carga cargando={cargando} error={error}>
                <Table columnas={COLUMNAS} filas={filas} />
            </Carga>
        </Card>
    );
}

