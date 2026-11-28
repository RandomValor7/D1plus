//  Aqui se realiza el cambio manual de cantidad con observación obligatoria (RF10).

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import { validarObligatorios } from "../../utils/validar";
import Alert from "../../components/ui/Alert";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import JustificacionForm from "../../components/common/JustificacionForm";

const VACIO = { item: "", cantidad: "" };

export default function ActualizarInventario() {
    const { datos, cargando, error, recargar } = useApi(() =>
        api.get("/inventarios/detalle")
    );
    const [form, setForm] = useState(VACIO);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    const cambiar = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });
    async function confirmar(observacion) {
        setMensaje("");
        setErrorApi("");
        const nuevos = validarObligatorios(form, Object.keys(VACIO));
        if (!nuevos.cantidad && Number(form.cantidad) < 0) {
            nuevos.cantidad = "No puede ser negativa";
        }
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        try {
            await api.post("/movimientos/ajuste", {
                id_inventario: Number(form.item),
                cantidad_nueva: Number(form.cantidad),
                observacion,
            });
            setForm(VACIO);
            setMensaje("Inventario actualizado correctamente.");
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Actualizar inventario manualmente">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <Select
                    etiqueta="Producto y ubicación"
                    name="item"
                    opciones={(datos ?? []).map((i) => ({
                        valor: i.id_inventaririo,
                        texto:
                            i.producto + " - " + i.ubicacion +
                            " (hay " + i.cantidad + ")",
                    }))}
                    value={form.item}
                    error={errores.item}
                    onChange={cambiar}
                />
                <Input
                    etiqueta="Nueva cantidad"
                    type="number"
                    name="cantidad"
                    value={form.cantidad}
                    error={errores.cantidad}
                    onChange={cambiar}
                />
                <JustificacionForm
                    etiqueta="Observación (obligatoria)"
                    textoBoton="Actualizar inventario"
                    onConfirmar={confirmar}
                />
            </Card>
        </Carga>
    );
}

