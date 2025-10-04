import React from 'react';
import _ from 'lodash'
import styles from "./Bubbles.module.css";

export default function Bubbles() {
    return (
        <div className={styles.bubbles}>
            {
                /* generate 10 <div className="bubble" key={i} /> */
                _.times(10, i => <div className={styles.bubble} key={i} />)
            }
        </div>
    );
}