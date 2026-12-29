import styles from "../css/Header.module.css";

interface Props {
  usuario: string;
  onSalir: () => void;
  onMenu: () => void;
}

const iniciales = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

export default function Header({ usuario, onSalir, onMenu }: Props) {
  return (
    <header className={styles.header}>
      <button className={styles.menu} onClick={onMenu} aria-label="Abrir menú">
        <span /><span /><span />
      </button>
      <div className={styles.derecha}>
        <div className={styles.usuario}>
          <span className={styles.avatar}>{iniciales(usuario)}</span>
          <span className={styles.nombre}>{usuario}</span>
        </div>
        <button className={styles.salir} onClick={onSalir}>Cerrar sesión</button>
      </div>
    </header>
  );
}