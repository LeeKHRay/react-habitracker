import styles from './Background.module.css';

export default function Background({ children }) {
    return (
        <div id='background' className={styles.background}>{children}</div>
    );
}
