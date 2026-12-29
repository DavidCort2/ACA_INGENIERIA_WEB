"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import styles from "./css/Page.module.css";
import Header from "./components/Header";
import Sidebar, { Vista } from "./components/Sidebar";
import Estadisticas, { ListaCategorias } from "./components/Estadisticas";
import Dashboard, { Categoria, CategoriaInput, Equipo, EquipoInput, Filtros, SIN_FILTROS } from "./components/Dashboard";

/* ============================================================ */
const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1").replace(/\/$/, "");
const TOKEN_KEY = "inventario:access-token";
const AUTH_EVENT = "inventario:auth-change";

function subscribeToken(onStoreChange: () => void) {
  window.addEventListener(AUTH_EVENT, onStoreChange);
  return () => window.removeEventListener(AUTH_EVENT, onStoreChange);
}

const getTokenSnapshot = () => sessionStorage.getItem(TOKEN_KEY);
const getServerTokenSnapshot = () => null;

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function http<T>(ruta: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API}${ruta}`, { ...init, headers });
  if (!res.ok) {
    if (res.status === 401 && ruta !== "/auth/login") {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
    const cuerpo = await res.json().catch(() => ({}));
    const detalle = cuerpo.detail;
    const mensaje = typeof detalle === "string"
      ? detalle
      : Array.isArray(detalle)
        ? detalle.map((error: { msg?: string }) => error.msg).filter(Boolean).join(" ")
        : "No se pudo completar la operación.";
    throw new ApiError(mensaje, res.status);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

/* ---- Categorías ---- */
const listarCategorias = async (): Promise<Categoria[]> => http<Categoria[]>("/categorias");
const obtenerInventario = () =>
  Promise.all([
    listarEquipos(),
    listarCategorias(),
    http<{ nombre: string }>("/auth/me"),
  ]);

async function crearCategoria(datos: CategoriaInput) {
  return http<Categoria>("/categorias", { method: "POST", body: JSON.stringify(datos) });
}

async function actualizarCategoria(id: number, datos: CategoriaInput) {
  return http<Categoria>(`/categorias/${id}`, { method: "PATCH", body: JSON.stringify(datos) });
}

async function eliminarCategoria(id: number) {
  return http<void>(`/categorias/${id}`, { method: "DELETE" });
}

/* ---- Equipos ---- */
const listarEquipos = async (): Promise<Equipo[]> => http<Equipo[]>("/equipos");

async function crearEquipo(datos: EquipoInput) {
  return http<Equipo>("/equipos", { method: "POST", body: JSON.stringify(datos) });
}

async function actualizarEquipo(id: number, datos: EquipoInput) {
  return http<Equipo>(`/equipos/${id}`, { method: "PATCH", body: JSON.stringify(datos) });
}

async function eliminarEquipo(id: number) {
  return http<void>(`/equipos/${id}`, { method: "DELETE" });
}

/* ============================================================ */

interface LoginProps {
  onLogin: (correo: string, password: string) => Promise<void>;
}

function Login({ onLogin }: LoginProps) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await onLogin(correo, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar sesión.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className={styles.login}>
      <section className={styles.loginCard}>
        <p className={styles.loginMarca}>TechInventory</p>
        <h1>Iniciar sesión</h1>
        <p className={styles.loginSub}>Ingresa con la cuenta creada al instalar el backend.</p>
        <form className={styles.loginForm} onSubmit={enviar}>
          <label>
            <span>Correo</span>
            <input type="email" autoComplete="username" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
          </label>
          <label>
            <span>Contraseña</span>
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className={styles.loginError} role="alert">{error}</p>}
          <button type="submit" disabled={enviando}>{enviando ? "Ingresando…" : "Ingresar"}</button>
        </form>
      </section>
    </main>
  );
}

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
  const token = useSyncExternalStore(subscribeToken, getTokenSnapshot, getServerTokenSnapshot);
  const [usuario, setUsuario] = useState("");

  useEffect(() => {
    if (!token) return;
    let vigente = true;
    async function cargar() {
      try {
        const [eq, cat, actual] = await obtenerInventario();
        if (!vigente) return;
        setEquipos(eq);
        setCategorias(cat);
        setUsuario(actual.nombre);
        setErrorCarga("");
      } catch (e) {
        if (vigente && !(e instanceof ApiError && e.status === 401)) {
          setErrorCarga(e instanceof Error ? e.message : "No se pudo cargar el inventario.");
        }
      } finally {
        if (vigente) setCargando(false);
      }
    }
    void cargar();
    return () => { vigente = false; };
  }, [token]);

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

  async function ingresar(correo: string, password: string) {
    const respuesta = await http<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ correo, password }),
    });
    sessionStorage.setItem(TOKEN_KEY, respuesta.access_token);
    setErrorCarga("");
    setCargando(true);
    window.dispatchEvent(new Event(AUTH_EVENT));
  }

  async function salir() {
    try {
      await http<void>("/auth/logout", { method: "POST" });
    } catch (e) {
      setAviso(e instanceof Error ? `Sesión cerrada localmente. ${e.message}` : "Sesión cerrada localmente.");
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_EVENT));
      setUsuario("");
      setEquipos([]);
      setCategorias([]);
    }
  }

  function reintentar() {
    setErrorCarga("");
    setCargando(true);
    void obtenerInventario().then(([eq, cat, actual]) => {
      setEquipos(eq);
      setCategorias(cat);
      setUsuario(actual.nombre);
    }).catch((e: unknown) => {
      if (!(e instanceof ApiError && e.status === 401)) {
        setErrorCarga(e instanceof Error ? e.message : "No se pudo cargar el inventario.");
      }
    }).finally(() => setCargando(false));
  }

  if (!token) return <Login onLogin={ingresar} />;

  return (
    <div className={`${styles.shell} ${colapsado ? styles.colapsado : ""}`}>
      <Sidebar
        vista={vista}
        abierto={menuAbierto}
        onCambiar={(v) => { setVista(v); setMenuAbierto(false); }}
        onCerrar={() => setMenuAbierto(false)}
      />
      <div className={styles.main}>
        <Header usuario={usuario || "Usuario"} onSalir={salir} onMenu={() => (window.matchMedia("(max-width: 860px)").matches ? setMenuAbierto(true) : setColapsado((c) => !c))} />
        <main className={styles.content}>
          {errorCarga ? (
            <div className={styles.error} role="alert">
              <p>{errorCarga}</p>
              <button onClick={reintentar}>Reintentar</button>
            </div>
          ) : vista === "equipos" ? (
            <Dashboard equipos={equipos} categorias={categorias} busqueda={busqueda} onBuscar={setBusqueda} cargando={cargando} filtros={filtros} onFiltros={setFiltros} onGuardar={guardar} onEliminar={eliminar} />
          ) : vista === "categorias" ? (
            <ListaCategorias equipos={equipos} categorias={categorias} onVerEquipos={verEquipos} onGuardar={guardarCategoria} onEliminar={quitarCategoria} />
          ) : (
            <Estadisticas nombre={usuario.split(" ")[0]} equipos={equipos} categorias={categorias} cargando={cargando} onVerEquipos={verEquipos} onGuardar={guardar} onEliminar={eliminar} />
          )}
        </main>
      </div>
      <div className={styles.aviso} role="status" aria-live="polite">{aviso}</div>
    </div>
  );
}