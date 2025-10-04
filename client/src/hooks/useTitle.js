import { useEffect } from "react";

export default function useTitle(title) {
    // set title in useEffect to avoid side-effect when rendering component
    useEffect(() => {
        document.title = title;
    }, [title]);
}
