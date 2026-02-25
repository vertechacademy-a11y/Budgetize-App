import './PageTransition.css';
import { useLocation } from 'react-router-dom';
import { useRef, useEffect, useState } from 'react';

export default function PageTransition({ children }) {
    const location = useLocation();
    const [displayChildren, setDisplayChildren] = useState(children);
    const [transitionStage, setTransitionStage] = useState('page-enter');

    useEffect(() => {
        setTransitionStage('page-enter');
        setDisplayChildren(children);
    }, [location.pathname]);

    return (
        <div
            key={location.pathname}
            className={`page-transition ${transitionStage}`}
        >
            {children}
        </div>
    );
}
