import { useEffect, useRef } from 'react';
import ReactGA from 'react-ga4';

const useTimeOnPageTracker = (pageName) => {
    const startTimeRef = useRef(Date.now());

    useEffect(() => {
        const startTime = startTimeRef.current;

        return () => {
            const endTime = Date.now();
            const timeSpentInSeconds = Math.round((endTime - startTime) / 1000);

            ReactGA.event({
                category: 'User Engagement',
                action: 'time_on_step',
                label: pageName,
                value: timeSpentInSeconds,
            });
        };
    }, [pageName]);
};

export default useTimeOnPageTracker;