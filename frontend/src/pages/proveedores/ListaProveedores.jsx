//Pantalla para consulta con búsqueda.

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import SearchFilter from "../../components/ui/SearchFilter";
import Table from "../../components/ui/Table";

const COLUMNAS = [
    { clave: "nit", titulo: "NIT" },
    { clave: "nombre", titulo: "Nombre" },
    { clave: "telefono", titulo: "Teléfono" },
    { clave: "correo", titulo: "Correo" },
    { clave: "direccion", titulo: "Dirección" },
];

export default function ListaProveedores() {
    const { datos, cargando, error } = useApi(() => api.get("/proveedores"));
    const [busqueda, setBusqueda] = useState("");
    const filas = (datos ?? []).filter((p) =>
        p.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
    return (
        <Card titulo="Lista de proveedores">
            <SearchFilter
                valor={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar proveedor..."
            />
            <Carga cargando={cargando} error={error}>
                <Table columnas={COLUMNAS} filas={filas} />
            </Carga>
        </Card>
    );
}

