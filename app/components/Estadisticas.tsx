"use client";

import { FormEvent, useMemo, useState } from "react";
import styles from "../css/Dashboard.module.css";
import { Selector, serieCategorias, serieEstados, Banner, IlusLaptop, IlusCarpeta, FormEquipo, Modal, Paginacion, usePagina, TablaEquipos, TarjetaDato, useModalesEquipo, IconAlert, IconCheck, IconDatabase, IconEye, IconFilter, IconFlecha, IconFolder, IconGrid, IconList, IconMonitor, IconPencil, IconPlus, IconSearch, IconTrash, IconUsers, IconoCategoria, ESTADOS, ETIQUETA_ESTADO, SIN_FILTROS, codigoCategoria, filtrarEquipos, valoresUnicos, Tono, Categoria, CategoriaInput, Equipo, EquipoInput, Estado, Filtros } from "./Dashboard";

/* ---------- Estadisticas.tsx ---------- */
/* ---------- Gráfica: equipos por categoría y estado (datos reales) ---------- */
function GraficaCategorias({ equipos, categorias, onVerEquipos }: { equipos: Equipo[]; categorias: Categoria[]; onVerEquipos: (f: Filtros) => void }) {
  const filas = useMemo(
    () =>
      categorias
        .map((c) => {
          const por = ESTADOS.map((s) => equipos.filter((e) => e.id_categoria === c.id_categoria && e.estado === s).length);
          return { c, por, total: por.reduce((a, b) => a + b, 0) };
        })
        .sort((a, b) => b.total - a.total),
    [equipos, categorias]
  );
  const max = Math.max(1, ...filas.map((f) => f.total));

  return (
    <div className={`${styles.panel} ${styles.panelGrafica}`}>
      <div className={styles.panelCab}>
        <div>
          <h2 className={styles.panelTitulo}><IconGrid />Equipos por categoría</h2>
          <p className={styles.panelSub}>Cantidad de equipos de cada categoría, separada por estado.</p>
        </div>
        <ul className={styles.leyenda}>
          {ESTADOS.map((s, i) => <li key={s}><i className={`${styles.punto} ${CLASE_SEG[i]}`} />{ETIQUETA_ESTADO[s]}</li>)}
        </ul>
      </div>
      <ul className={styles.graficaLista}>
        {filas.map(({ c, por, total }) => (
          <li key={c.id_categoria}>
            <button className={styles.filaGrafica} onClick={() => onVerEquipos({ ...SIN_FILTROS, categoria: c.id_categoria })} aria-label={`${c.nombre}: ${total} equipos. Ver equipos`}>
              <span className={styles.nombreGrafica}><IconoCategoria nombre={c.nombre} />{c.nombre}</span>
              <span className={styles.pistaGrafica}>
                <span className={styles.apilada} style={{ width: `${(total / max) * 100}%` }}>
                  {por.map((v, i) => v > 0 && <span key={ESTADOS[i]} className={CLASE_SEG[i]} style={{ flex: v }} title={`${ETIQUETA_ESTADO[ESTADOS[i]]}: ${v}`} />)}
                </span>
              </span>
              <span className={styles.totalGrafica}>{total}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const POR_PAGINA = 3;
const CLASE_SEG = [styles.segVerde, styles.segAzul, styles.segRojo]; // mismo orden que ESTADOS

interface PropsInicio {
  nombre: string;
  equipos: Equipo[];
  categorias: Categoria[];
  cargando: boolean;
  onVerEquipos: (f: Filtros) => void;
  onGuardar: (datos: EquipoInput, id?: number) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
}

/* ---------- Inicio ---------- */
export default function Estadisticas({ nombre, equipos, categorias, cargando, onVerEquipos, onGuardar, onEliminar }: PropsInicio) {
  const m = useModalesEquipo({ categorias, equipos, onGuardar, onEliminar });
  const [q, setQ] = useState("");
  const [categoria, setCategoria] = useState(0);
  const [estado, setEstado] = useState("");

  const marcas = useMemo(() => valoresUnicos(equipos.map((e) => e.marca)), [equipos]);
  const ubicaciones = useMemo(() => valoresUnicos(equipos.map((e) => e.ubicacion)), [equipos]);

  // Los más recientes primero.
  const visibles = useMemo(
    () => filtrarEquipos(equipos, q, { estado, categoria, ubicacion: "" }).sort((a, b) => b.id_equipo - a.id_equipo),
    [equipos, q, estado, categoria]
  );

  const [pagina, setPagina] = usePagina(`${q}|${estado}|${categoria}`);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const pag = Math.min(pagina, paginas);
  const enPagina = visibles.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);

  const cuenta = (s: Estado) => equipos.filter((e) => e.estado === s).length;
  const hayFiltros = q || estado || categoria;
  const ver = (estado: string) => onVerEquipos({ ...SIN_FILTROS, estado });
  const opcCategorias = [{ value: 0, label: "Todas las categorías" }, ...categorias.map((c) => ({ value: c.id_categoria, label: c.nombre }))];
  const opcEstados = [{ value: "", label: "Todos los estados" }, ...ESTADOS.map((x) => ({ value: x, label: ETIQUETA_ESTADO[x] }))];

  return (
    <section>
      <Banner grande titulo={`¡Bienvenido, ${nombre}!`} subtitulo="Aquí puedes consultar el estado de los equipos tecnológicos." ilustracion={<IlusLaptop />} />

      <div className={styles.rejillaDatos}>
        <TarjetaDato tono="azul" serie={serieCategorias(equipos, categorias)} titulo="Equipos por categoría" icono={<IconMonitor />} valor={equipos.length} etiqueta="Total de equipos" onClick={() => ver("")} />
        <TarjetaDato tono="verde" serie={serieCategorias(equipos, categorias, "DISPONIBLE")} titulo="Equipos por categoría" icono={<IconCheck />} valor={cuenta("DISPONIBLE")} etiqueta="Disponibles" onClick={() => ver("DISPONIBLE")} />
        <TarjetaDato tono="violeta" serie={serieCategorias(equipos, categorias, "EN_USO")} titulo="Equipos por categoría" icono={<IconUsers />} valor={cuenta("EN_USO")} etiqueta="En uso" onClick={() => ver("EN_USO")} />
        <TarjetaDato tono="rojo" serie={serieCategorias(equipos, categorias, "INACTIVO")} titulo="Equipos por categoría" icono={<IconAlert />} valor={cuenta("INACTIVO")} etiqueta="Inactivos" onClick={() => ver("INACTIVO")} />
      </div>

      <div className={styles.inicioCols}>
        <div className={styles.panel}>
          <div className={styles.panelCab}>
            <div>
              <h2 className={styles.panelTitulo}><IconDatabase />Equipos registrados</h2>
              <p className={styles.panelSub}>Consulta los últimos equipos del inventario.</p>
            </div>
            <button className={styles.verTodos} onClick={() => onVerEquipos(SIN_FILTROS)}>Ver todos<IconFlecha /></button>
          </div>

          <div className={`${styles.herramientas} ${styles.herramientasPanel}`}>
            <div className={styles.buscador}>
              <IconSearch />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar equipo…" aria-label="Buscar equipos" />
            </div>
            <Selector icono={<IconFilter />} etiqueta="Filtrar por categoría" valor={categoria} opciones={opcCategorias} onCambiar={(v) => setCategoria(Number(v))} />
            <Selector icono={<IconCheck />} etiqueta="Filtrar por estado" valor={estado} opciones={opcEstados} onCambiar={(v) => setEstado(String(v))} />
          </div>

          <TablaEquipos
            equipos={enPagina}
            categorias={categorias}
            cargando={cargando}
            textoVacio={hayFiltros ? "Ningún equipo coincide con la búsqueda o los filtros." : "Aún no hay equipos. Regístralos con el formulario."}
            onVer={m.ver}
            onEditar={m.editar}
            onEliminar={m.eliminar}
          />
          <Paginacion pagina={pag} total={visibles.length} porPagina={POR_PAGINA} unidad="equipos" onCambiar={setPagina} />
        </div>

        <div className={`${styles.panel} ${styles.panelForm}`}>
          <h2 className={styles.panelTitulo}><span className={styles.masCirculo}><IconPlus /></span>Registrar nuevo equipo</h2>
          <FormEquipo modo="panel" equipo={null} categorias={categorias} marcas={marcas} ubicaciones={ubicaciones} onGuardar={onGuardar} />
        </div>
      </div>

      {equipos.length > 0 && <GraficaCategorias equipos={equipos} categorias={categorias} onVerEquipos={onVerEquipos} />}

      {m.modales}
    </section>
  );
}

/* ---------- Categorias.tsx ---------- */
const POR_PAGINA_CAT = 5;
const TONOS: Tono[] = ["azul", "verde", "violeta", "rojo"];

interface PropsCat {
  equipos: Equipo[];
  categorias: Categoria[];
  onVerEquipos: (f: Filtros) => void;
  onGuardar: (datos: CategoriaInput, id?: number) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
}

export function ListaCategorias({ equipos, categorias, onVerEquipos, onGuardar, onEliminar }: PropsCat) {
  const [q, setQ] = useState("");
  const [form, setForm] = useState<{ categoria: Categoria | null } | null>(null);
  const [porEliminar, setPorEliminar] = useState<Categoria | null>(null);
  const [errorEliminar, setErrorEliminar] = useState("");

  const cuenta = useMemo(() => {
    const mapa = new Map<number, number>();
    equipos.forEach((e) => mapa.set(e.id_categoria, (mapa.get(e.id_categoria) ?? 0) + 1));
    return mapa;
  }, [equipos]);
  const cantidad = (c: Categoria) => cuenta.get(c.id_categoria) ?? 0;

  // Tarjetas: las categorías con más equipos y "Otros" con el resto.
  const resumen = useMemo(() => {
    const orden = [...categorias].sort((a, b) => (cuenta.get(b.id_categoria) ?? 0) - (cuenta.get(a.id_categoria) ?? 0));
    if (orden.length <= 4) return { principales: orden, otros: null as number | null };
    const principales = orden.slice(0, 3);
    return { principales, otros: equipos.length - principales.reduce((s, c) => s + (cuenta.get(c.id_categoria) ?? 0), 0) };
  }, [categorias, cuenta, equipos.length]);

  const visibles = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? categorias.filter((c) => `${c.nombre} ${c.descripcion ?? ""}`.toLowerCase().includes(t)) : categorias;
  }, [categorias, q]);

  const [pagina, setPagina] = usePagina(q);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA_CAT));
  const pag = Math.min(pagina, paginas);
  const enPagina = visibles.slice((pag - 1) * POR_PAGINA_CAT, pag * POR_PAGINA_CAT);

  async function confirmarEliminar() {
    if (!porEliminar) return;
    try {
      await onEliminar(porEliminar.id_categoria);
      setPorEliminar(null);
      setErrorEliminar("");
    } catch (e) {
      setErrorEliminar(e instanceof Error ? e.message : "No se pudo eliminar la categoría.");
    }
  }

  return (
    <section>
      <Banner titulo="Categorías" subtitulo="Administra las categorías de equipos del inventario." icono={<IconFolder />} ilustracion={<IlusCarpeta />} accion={{ texto: "Nueva categoría", onClick: () => setForm({ categoria: null }) }} />

      <div className={styles.rejillaDatos}>
        {resumen.principales.map((c, i) => (
          <TarjetaDato key={c.id_categoria} tono={TONOS[i]} serie={serieEstados(equipos, c.id_categoria)} titulo="Disponibles, en uso e inactivos" icono={<IconoCategoria nombre={c.nombre} />} valor={cantidad(c)} etiqueta={c.nombre} onClick={() => onVerEquipos({ ...SIN_FILTROS, categoria: c.id_categoria })} />
        ))}
        {resumen.otros !== null && (
          <TarjetaDato tono="rojo" icono={<IconGrid />} valor={resumen.otros} etiqueta="Otros" onClick={() => onVerEquipos(SIN_FILTROS)} />
        )}
      </div>

      <div className={styles.panel}>
        <div className={styles.panelCab}>
          <div>
            <h2 className={styles.panelTitulo}><IconList />Listado de categorías</h2>
            <p className={styles.panelSub}>Consulta y gestiona las categorías disponibles.</p>
          </div>
          <div className={`${styles.buscador} ${styles.buscadorCorto}`}>
            <IconSearch />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar categoría…" aria-label="Buscar categorías" />
          </div>
        </div>

        <div className={styles.tablaWrap}>
          <table className={styles.tabla}>
            <thead>
              <tr>
                <th>ID</th><th>Categoría</th><th>Descripción</th>
                <th className={styles.centro}>Cantidad de equipos</th><th>Estado</th>
                <th className={styles.thAcciones}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {enPagina.length === 0 ? (
                <tr><td colSpan={6} className={styles.vacio}>{q ? "Ninguna categoría coincide con la búsqueda." : "Aún no hay categorías. Crea la primera con “Nueva categoría”."}</td></tr>
              ) : (
                enPagina.map((c) => (
                  <tr key={c.id_categoria}>
                    <td className={styles.codigo} data-label="ID">{codigoCategoria(c.id_categoria)}</td>
                    <td>
                      <div className={styles.celdaEquipo}>
                        <span className={styles.mini}><IconoCategoria nombre={c.nombre} /></span>
                        <strong>{c.nombre}</strong>
                      </div>
                    </td>
                    <td data-label="Descripción">{c.descripcion || "Sin descripción."}</td>
                    <td className={styles.centro} data-label="Equipos">{cantidad(c)}</td>
                    <td data-label="Estado"><span className={`${styles.estado} ${styles.disponible}`}>Activa</span></td>
                    <td className={styles.celdaAcciones}>
                      <div className={styles.grupoAcc}>
                        <button className={styles.accion} onClick={() => onVerEquipos({ ...SIN_FILTROS, categoria: c.id_categoria })} aria-label={`Ver equipos de ${c.nombre}`} title="Ver equipos"><IconEye /></button>
                        <button className={styles.accion} onClick={() => setForm({ categoria: c })} aria-label={`Editar ${c.nombre}`} title="Editar"><IconPencil /></button>
                        <button className={`${styles.accion} ${styles.accionPeligro}`} onClick={() => { setErrorEliminar(""); setPorEliminar(c); }} aria-label={`Eliminar ${c.nombre}`} title="Eliminar"><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Paginacion pagina={pag} total={visibles.length} porPagina={POR_PAGINA_CAT} unidad="categorías" onCambiar={setPagina} />
      </div>

      {form && (
        <Modal titulo={form.categoria ? "Editar categoría" : "Nueva categoría"} chico onCerrar={() => setForm(null)}>
          <FormCategoria key={form.categoria?.id_categoria ?? "nueva"} categoria={form.categoria} onGuardar={onGuardar} onCerrar={() => setForm(null)} />
        </Modal>
      )}

      {porEliminar && (
        <Modal titulo="¿Eliminar esta categoría?" chico alerta onCerrar={() => setPorEliminar(null)}>
          <p className={styles.textoModal}>Se eliminará <strong>{porEliminar.nombre}</strong>. Esta acción no se puede deshacer.</p>
          {errorEliminar && <p className={styles.errorForm} role="alert">{errorEliminar}</p>}
          <div className={styles.acciones}>
            <button className={styles.secundario} onClick={() => setPorEliminar(null)}>Cancelar</button>
            <button className={styles.peligroBoton} onClick={confirmarEliminar}>Eliminar categoría</button>
          </div>
        </Modal>
      )}
    </section>
  );
}

function FormCategoria({ categoria, onGuardar, onCerrar }: { categoria: Categoria | null; onGuardar: PropsCat["onGuardar"]; onCerrar: () => void }) {
  const [nombre, setNombre] = useState(categoria?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(categoria?.descripcion ?? "");
  const [errorNombre, setErrorNombre] = useState("");
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    setErrorGeneral("");
    if (!nombre.trim()) return setErrorNombre("Escribe el nombre de la categoría.");
    setGuardando(true);
    try {
      await onGuardar({ nombre: nombre.trim(), descripcion: descripcion.trim() || null }, categoria?.id_categoria);
      onCerrar();
    } catch (e) {
      setErrorGeneral(e instanceof Error ? e.message : "No se pudo guardar la categoría.");
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <div className={`${styles.grid} ${styles.unaColumna}`}>
        <label className={styles.campo}>
          <span>Nombre <i className={styles.req}>*</i></span>
          <input autoFocus value={nombre} maxLength={50} onChange={(e) => { setNombre(e.target.value); setErrorNombre(""); }} placeholder="Ej. Servidores" />
          {errorNombre && <small>{errorNombre}</small>}
        </label>
        <label className={styles.campo}>
          <span>Descripción</span>
          <input value={descripcion} maxLength={150} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej. Equipos de procesamiento y almacenamiento" />
        </label>
      </div>
      {errorGeneral && <p className={styles.errorForm} role="alert">{errorGeneral}</p>}
      <div className={styles.acciones}>
        <button type="button" className={styles.secundario} onClick={onCerrar}>Cancelar</button>
        <button type="submit" className={styles.primario} disabled={guardando}>{guardando ? "Guardando…" : categoria ? "Guardar cambios" : "Crear categoría"}</button>
      </div>
    </form>
  );
}