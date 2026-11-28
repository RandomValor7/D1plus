//El administrador registra usuarios (RF01). Valida que el correo no se repita.

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import { validarObligatorios } from "../../utils/validar";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";

const VACIO = {
    nombre: "",
    correo: "",
    cargo: "",
    id_rol: "",
    contrasena: "",
};

export default function RegistrarUsuario() {
    const { datos, cargando, error, recargar } = useApi(async () => {
        const [usuarios, roles] = await Promise.all([
            api.get("/usuarios"),
            api.get("/roles"),
        ]);
        return { usuarios, roles };
    });
    const [form, setForm] = useState(VACIO);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    const cambiar = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });
    async function guardar(e) {
        e.preventDefault();
        setMensaje("");
        setErrorApi("");
        const nuevos = validarObligatorios(form, Object.keys(VACIO));
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        try {
            await api.post("/usuarios", form);
            setForm(VACIO);
            setMensaje("Usuario registrado correctamente.");
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    const roles = datos?.roles ?? [];
    const nombreRol = (id) =>
        roles.find((r) => r.id_rol === id)?.nombre_rol ?? id;
    const columnas = [
        { clave: "nombre", titulo: "Nombre" },
        { clave: "correo", titulo: "Correo" },
        { clave: "cargo", titulo: "Cargo" },
        {
            clave: "id_rol",
            titulo: "Rol",
            render: (u) => nombreRol(u.id_rol),
        },
        {
            clave: "estado",
            titulo: "Estado",
            render: (u) => (
                <StatusBadge estado={u.estado === 1 ? "Activo" : "Inactivo"} />
            ),
        },
    ];
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Registrar usuario">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <form onSubmit={guardar}>
                    <Input
                        etiqueta="Nombre completo"
                        name="nombre"
                        value={form.nombre}
                        error={errores.nombre}
                        onChange={cambiar}
                    />
                    <Input
                        etiqueta="Correo electrónico"
                        type="email"
                        name="correo"
                        value={form.correo}
                        error={errores.correo}
                        onChange={cambiar}
                    />
                    <Input
                        etiqueta="Cargo"
                        name="cargo"
                        value={form.cargo}
                        error={errores.cargo}
                        onChange={cambiar}
                    />
                    <Select
                        etiqueta="Rol"
                        name="id_rol"
                        opciones={roles.map((r) => ({
                            valor: r.id_rol,
                            texto: r.nombre_rol,
                        }))}
                        value={form.id_rol}
                        error={errores.id_rol}
                        onChange={cambiar}
                    />
                    <Input
                        etiqueta="Contraseña"
                        type="password"
                        name="contrasena"
                        value={form.contrasena}
                        error={errores.contrasena}
                        onChange={cambiar}
                    />
                    <div className="acciones">
                        <Button type="submit">Guardar</Button>
                        <Button
                            variante="secundario"
                            onClick={() => setForm(VACIO)}
                        >
                            Cancelar
                        </Button>
                    </div>
                </form>
            </Card>
            <Card titulo="Usuarios registrados">
                <Table columnas={columnas} filas={datos?.usuarios ?? []} />
            </Card>
        </Carga>
    );
}

