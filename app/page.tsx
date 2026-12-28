"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./css/Page.module.css";
import inventario from "./inventario.json";
import Header from "./components/Header";
import Sidebar, { Vista } from "./components/Sidebar";
import Estadisticas, { ListaCategorias } from "./components/Estadisticas";
import Dashboard, { Categoria, CategoriaInput, Equipo, EquipoInput, Filtros, SIN_FILTROS } from "./components/Dashboard";

/* ============================================================
   CAPA DE DATOS
   - Sin NEXT_PUBLIC_API_URL: funciona en el navegador (localStorage) con
     los datos de ejemplo de la base de datos.
   - Con NEXT_PUBLIC_API_URL (ej. http://localhost:4000/api): usa el backend.
       GET /categorias · POST /categorias · PUT /categorias/:id · DELETE /categorias/:id
       GET /equipos · POST /equipos · PUT /equipos/:id · DELETE /equipos/:id
     Los errores deben venir como JSON { "error": "mensaje" }.
   ============================================================ */
const API = process.env.NEXT_PUBLIC_API_URL;
const KEY = "inventario-equipos:v4"; // sube el número para volver a cargar el JSON
const KEY_CAT = "inventario-categorias:v2";
const USUARIO = "Laura Muñoz";

// Datos de ejemplo: edítalos en app/inventario.json
const CATEGORIAS_SEED = inventario.categorias as Categoria[];
const EQUIPOS_SEED = inventario.equipos as Equipo[];

function leer<T>(clave: string, semilla: T[]): T[] {
  try {
    const raw = localStorage.getItem(clave);
    if (raw) return JSON.parse(raw) as T[];
  } catch {}
  return semilla;
}
function guardarLocal<T>(clave: string, lista: T[]) {
  try { localStorage.setItem(clave, JSON.stringify(lista)); } catch {}
}
const leerLocal = () => leer<Equipo>(KEY, EQUIPOS_SEED);
const leerCategoriasLocal = () => leer<Categoria>(KEY_CAT, CATEGORIAS_SEED);

async function http<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${ruta}`, { headers: { "Content-Type": "application/json" }, ...init });
  if (!res.ok) {
    const cuerpo = await res.json().catch(() => ({}));
    throw new Error(cuerpo.error || "No se pudo completar la operación.");
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const normal = (t: string) => t.trim().toLowerCase();

// En la BD el código es único sin importar mayúsculas ni espacios; el serial NO es único.
function validarCodigo(lista: Equipo[], datos: EquipoInput, idActual?: number) {
  if (lista.some((e) => e.id_equipo !== idActual && normal(e.codigo) === normal(datos.codigo)))
    throw new Error("Ya existe un equipo con ese código.");
}
function validarNombreCategoria(lista: Categoria[], datos: CategoriaInput, idActual?: number) {
  if (lista.some((c) => c.id_categoria !== idActual && normal(c.nombre) === normal(datos.nombre)))
    throw new Error("Ya existe una categoría con ese nombre.");
}

/* ---- Categorías ---- */
const listarCategorias = async (): Promise<Categoria[]> =>
  API ? http<Categoria[]>("/categorias") : leerCategoriasLocal();

async function crearCategoria(datos: CategoriaInput) {
  if (API) return http<Categoria>("/categorias", { method: "POST", body: JSON.stringify(datos) });
  const lista = leerCategoriasLocal();
  validarNombreCategoria(lista, datos);
  const id = lista.reduce((m, c) => Math.max(m, c.id_categoria), 0) + 1;
  guardarLocal(KEY_CAT, [...lista, { ...datos, id_categoria: id }]);
}

async function actualizarCategoria(id: number, datos: CategoriaInput) {
  if (API) return http<Categoria>(`/categorias/${id}`, { method: "PUT", body: JSON.stringify(datos) });
  const lista = leerCategoriasLocal();
  validarNombreCategoria(lista, datos, id);
  guardarLocal(KEY_CAT, lista.map((c) => (c.id_categoria === id ? { ...datos, id_categoria: id } : c)));
}

async function eliminarCategoria(id: number) {
  if (API) return http<void>(`/categorias/${id}`, { method: "DELETE" });
  if (leerLocal().some((e) => e.id_categoria === id))
    throw new Error("No se puede eliminar: la categoría tiene equipos asociados.");
  guardarLocal(KEY_CAT, leerCategoriasLocal().filter((c) => c.id_categoria !== id));
}

/* ---- Equipos ---- */
const listarEquipos = async (): Promise<Equipo[]> =>
  API ? http<Equipo[]>("/equipos") : leerLocal();

async function crearEquipo(datos: EquipoInput) {
  if (API) return http<Equipo>("/equipos", { method: "POST", body: JSON.stringify(datos) });
  const lista = leerLocal();
  validarCodigo(lista, datos);
  const id = lista.reduce((m, e) => Math.max(m, e.id_equipo), 0) + 1;
  guardarLocal(KEY, [...lista, { ...datos, id_equipo: id }]);
}

async function actualizarEquipo(id: number, datos: EquipoInput) {
  if (API) return http<Equipo>(`/equipos/${id}`, { method: "PUT", body: JSON.stringify(datos) });
  const lista = leerLocal();
  validarCodigo(lista, datos, id);
  guardarLocal(KEY, lista.map((e) => (e.id_equipo === id ? { ...datos, id_equipo: id } : e)));
}

async function eliminarEquipo(id: number) {
  if (API) return http<void>(`/equipos/${id}`, { method: "DELETE" });
  guardarLocal(KEY, leerLocal().filter((e) => e.id_equipo !== id));
}

/* ============================================================ */

export default function Page() {
  const [vista, setVista] = useState<Vista>("inicio");
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [colapsado, setColapsado] = useState(false);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");
    try {
      const [eq, cat] = await Promise.all([listarEquipos(), listarCategorias()]);
      setEquipos(eq);
      setCategorias(cat);
    } catch (e) {
      setErrorCarga(e instanceof Error ? e.message : "No se pudo cargar el inventario.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 3000);
    return () => clearTimeout(t);
  }, [aviso]);

  function verEquipos(f: Filtros) {
    setFiltros(f);
    setBusqueda("");
    setVista("equipos");
  }

  async function guardar(datos: EquipoInput, id?: number) {
    if (id) {
      await actualizarEquipo(id, datos);
      setAviso("Cambios guardados");
    } else {
      await crearEquipo(datos);
      setAviso("Equipo registrado");
    }
    setEquipos(await listarEquipos());
  }

  async function eliminar(id: number) {
    await eliminarEquipo(id);
    setEquipos(await listarEquipos());
    setAviso("Equipo eliminado");
  }

  async function guardarCategoria(datos: CategoriaInput, id?: number) {
    if (id) {
      await actualizarCategoria(id, datos);
      setAviso("Cambios guardados");
    } else {
      await crearCategoria(datos);
      setAviso("Categoría creada");
    }
    setCategorias(await listarCategorias());
  }

  async function quitarCategoria(id: number) {
    await eliminarCategoria(id);
    setCategorias(await listarCategorias());
    setAviso("Categoría eliminada");
  }

  return (
    <div className={`${styles.shell} ${colapsado ? styles.colapsado : ""}`}>
      <Sidebar
        vista={vista}
        abierto={menuAbierto}
        onCambiar={(v) => { setVista(v); setMenuAbierto(false); }}
        onCerrar={() => setMenuAbierto(false)}
      />
      <div className={styles.main}>
        <Header usuario={USUARIO} alertas={equipos.filter((e) => e.estado === "INACTIVO").length} onMenu={() => (window.matchMedia("(max-width: 860px)").matches ? setMenuAbierto(true) : setColapsado((c) => !c))} />
        <main className={styles.content}>
          {errorCarga ? (
            <div className={styles.error} role="alert">
              <p>{errorCarga}</p>
              <button onClick={cargar}>Reintentar</button>
            </div>
          ) : vista === "equipos" ? (
            <Dashboard equipos={equipos} categorias={categorias} busqueda={busqueda} onBuscar={setBusqueda} cargando={cargando} filtros={filtros} onFiltros={setFiltros} onGuardar={guardar} onEliminar={eliminar} />
          ) : vista === "categorias" ? (
            <ListaCategorias equipos={equipos} categorias={categorias} onVerEquipos={verEquipos} onGuardar={guardarCategoria} onEliminar={quitarCategoria} />
          ) : (
            <Estadisticas nombre={USUARIO.split(" ")[0]} equipos={equipos} categorias={categorias} cargando={cargando} onVerEquipos={verEquipos} onGuardar={guardar} onEliminar={eliminar} />
          )}
        </main>
      </div>
      <div className={styles.aviso} role="status" aria-live="polite">{aviso}</div>
    </div>
  );
}