import styles from './CarouselItem.module.css';

export default function CarouselItem({ src, legend }) {
    return (
        <div className={styles.carouselItem}>
            <img className={styles.carouselImg} src={`/img/${src}`} alt="" />
            <h1 className={styles.legend}>{legend}</h1>
        </div>
    );
}