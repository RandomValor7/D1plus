import { useState } from "react";
import { ACCESO } from "../../config/permisos";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import SearchFilter from "../../components/ui/SearchFilter";
import Select from "../../components/ui/Select";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";

const ESTADOS = ["Pendiente", "Aprobado", "Despachado", "Recibido", "Rechazado"];

export default function ListaPedidos() {
    const { usuario } = useAuth();
    const { datos, cargando, error, recargar } = useApi(() =>
        api.get("/pedidos")
    );
    const [busqueda, setBusqueda] = useState("");
    const [estado, setEstado] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    // Quien pide mercancia es quien confirma que llego (RF20)
    const puedeRecibir = ACCESO.pedir.includes(usuario.rol);
    async function recibir(id) {
        setMensaje("");
        setErrorApi("");
        try {
            await api.patch("/pedidos/" + id + "/recibir");
            setMensaje("Pedido #" + id + " recibido.");
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    const filas = (Array.isArray(datos) ? datos : []).filter(
        (p) =>
            (p.proveedor ?? "").toLowerCase().includes(busqueda.toLowerCase()) &&
            (estado === "" || p.estado === estado)
    );
    const columnas = [
        { clave: "id_pedido", titulo: "N.º" },
        { clave: "fecha_pedido", titulo: "Fecha" },
        { clave: "proveedor", titulo: "Proveedor" },
        { clave: "tipo_pedido", titulo: "Tipo" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (p) => <StatusBadge estado={p.estado} />,
        },
        {
            clave: "accion",
            titulo: "",
            render: (p) =>
                puedeRecibir &&
                p.estado === "Despachado" && (
                    <Button onClick={() => recibir(p.id_pedido)}>Recibir</Button>
                ),
        },
    ];
    return (
        <Card titulo="Lista de pedidos">
            {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
            {errorApi && <Alert tipo="error">{errorApi}</Alert>}
            <SearchFilter
                valor={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar por proveedor..."
            >
                <Select
                    etiqueta="Estado"
                    textoVacio="Todos"
                    opciones={ESTADOS}
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                />
            </SearchFilter>
            <Carga cargando={cargando} error={error}>
                <Table columnas={columnas} filas={filas} />
            </Carga>
        </Card>
    );
}

