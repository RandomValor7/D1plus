// El administrador se encarga de cambiar el rol de cada usuario (RF03).

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Table from "../../components/ui/Table";

export default function AsignarRoles() {
    const { datos, cargando, error, recargar } = useApi(async () => {
        const [usuarios, roles] = await Promise.all([
            api.get("/usuarios"),
            api.get("/roles"),
        ]);
        return { usuarios, roles };
    });
    // Cambios pendientes: { id_usuario: id_rol_nuevo }
    const [cambios, setCambios] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    async function guardar() {
        setMensaje("");
        setErrorApi("");
        try {
            for (const [id, id_rol] of Object.entries(cambios)) {
                await api.put("/usuarios/" + id, { id_rol: Number(id_rol) });
            }
            setCambios({});
            setMensaje("Roles actualizados.");
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    const columnas = [
        { clave: "nombre", titulo: "Usuario" },
        { clave: "correo", titulo: "Correo" },
        {
            clave: "id_rol",
            titulo: "Rol",
            render: (u) => (
                <select
                    className="select-tabla"
                    value={cambios[u.id_usuario] ?? u.id_rol}
                    onChange={(e) =>
                        setCambios({ ...cambios, [u.id_usuario]: e.target.value })
                    }
                >
                    {(datos?.roles ?? []).map((r) => (
                        <option key={r.id_rol} value={r.id_rol}>
                            {r.nombre_rol}
                        </option>
                    ))}
                </select>
            ),
        },
    ];
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Asignar roles">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <Table columnas={columnas} filas={datos?.usuarios ?? []} />
                <div className="acciones">
                    <Button
                        onClick={guardar}
                        disabled={Object.keys(cambios).length === 0}
                    >
                        Guardar cambios
                    </Button>
                </div>
            </Card>
        </Carga>
    );
}

