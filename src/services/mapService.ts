export interface RouteStep {
    instruction: string;
    distance: number;
    duration: number;
    name: string;
}

export interface RouteData {
    coordinates: [number, number][];
    distance: number;
    duration: number;
    steps: RouteStep[];
}

/**
 * Fetches road distances from one point to many destinations using OSRM Table API.
 */
export const getDistancesMatrix = async (start: [number, number], destinations: [number, number][], travelMode: 'driving' | 'walking' | 'cycling' = 'driving'): Promise<number[]> => {
    try {
        const coords = [start, ...destinations].map(c => `${c[1]},${c[0]}`).join(';');
        const url = `https://router.project-osrm.org/table/v1/${travelMode}/${coords}?sources=0&annotations=distance`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.code !== 'Ok' || !data.distances) return destinations.map(() => 0);
        return data.distances[0].slice(1); // Remove distance to self (0)
    } catch (error) {
        console.error('Matrix API Error:', error);
        return destinations.map(() => 0);
    }
};

/**
 * Fetches a route between two points using the OSRM public API with detailed steps.
 */
export const getRoute = async (start: [number, number], end: [number, number], travelMode: 'driving' | 'walking' | 'cycling' = 'driving'): Promise<RouteData | null> => {
    try {
        const modeMap = { driving: 'driving', walking: 'walking', cycling: 'cycling' };
        const url = `https://router.project-osrm.org/route/v1/${modeMap[travelMode]}/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson&steps=true`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
            console.error('OSRM API Error:', data);
            return null;
        }

        const route = data.routes[0];
        const steps = route.legs[0].steps.map((s: any) => ({
            instruction: s.maneuver.instruction,
            distance: s.distance,
            duration: s.duration,
            name: s.name || 'Unnamed path'
        }));

        return {
            coordinates: route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]) as [number, number][],
            distance: route.distance,
            duration: route.duration,
            steps: steps
        };
    } catch (error) {
        console.error('Map Service Error:', error);
        return null;
    }
};

/**
 * Generates an AI summary for a route.
 */
export const getRouteSummary = async (startName: string, endName: string, distance: number, mode: string = 'driving'): Promise<string> => {
    const distKm = (distance / 1000).toFixed(1);
    const prompt = `Provide a very brief (1-2 sentences), encouraging summary for a ${distKm}km ${mode} route from ${startName} to ${endName} at Kabale University. Mention something about the terrain or convenience for this specific mode of transport.`;

    const { getTravelAdvice } = await import('./aiService');
    return await getTravelAdvice(prompt);
};
